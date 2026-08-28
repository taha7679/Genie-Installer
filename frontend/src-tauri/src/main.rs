#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::command;
use std::process::Command;
use std::path::{Path, PathBuf};
use std::fs::{File, copy, remove_file};
use std::io::Read;
use std::thread;
use std::time::Duration;
use tauri_plugin_fs;

#[command]
fn whisper_transcribe_wav(wav_path: String) -> Result<String, String> {
    // 1. SETUP PATHS
    let exe_dir = std::env::current_exe()
        .map_err(|e| e.to_string())?
        .parent()
        .ok_or("Failed to resolve exe dir")?
        .to_path_buf();

    let mut whisper_exe = exe_dir.join("bin").join("whisper-cli.exe");
    let mut model_path  = exe_dir.join("models").join("ggml-base.en.bin");

    // Dev Fallback
    if !whisper_exe.exists() {
        let dev_whisper = exe_dir.join("../../bin/whisper-cli.exe");
        let dev_model   = exe_dir.join("../../models/ggml-base.en.bin");
        if dev_whisper.exists() {
            whisper_exe = dev_whisper.canonicalize().map_err(|e| e.to_string())?;
            model_path = dev_model.canonicalize().map_err(|e| e.to_string())?;
        }
    }

    // 2. SAFE ZONE COPY (Fixes "Space in Username")
    let safe_wav_path = exe_dir.join("temp_audio_safe.wav");
    let input_path = PathBuf::from(&wav_path);
    
    if let Err(e) = copy(&input_path, &safe_wav_path) {
        return Err(format!("Copy failed: {}", e));
    }

    // 3. ANTIVIRUS SLEEP (Fixes "File Locked")
    thread::sleep(Duration::from_millis(500));

    // 4. PREPARE STRINGS
    let whisper_str = whisper_exe.to_string_lossy().replace("\\\\?\\", "");
    let model_str   = model_path.to_string_lossy().replace("\\\\?\\", "");
    let wav_str     = safe_wav_path.to_string_lossy().replace("\\\\?\\", "");

    // 5. SANITY CHECK
    let mut file = File::open(&safe_wav_path).map_err(|e| format!("Lock Error: {}", e))?;
    let mut buffer = [0u8; 12];
    if file.read_exact(&mut buffer).is_err() { return Err("File empty".into()); }
    if &buffer[0..4] != b"RIFF" || &buffer[8..12] != b"WAVE" { return Err("Invalid WAV".into()); }

    println!("--------------------------------------------------");
    println!("EXEC:   {}", whisper_str);
    println!("MODE:   STABLE (Prompt Enabled, No VAD)");
    println!("INPUT:  {}", wav_str);
    println!("--------------------------------------------------");

    // 6. RUN STABLE COMMAND
    // We utilize the PROMPT to fix accuracy, but use -f to fix the crash.
    let output = Command::new(&whisper_str)
        .arg("-m").arg(&model_str)
        .arg("-l").arg("en")
        .arg("-nt") // No timestamps
        .arg("-np") // No system prints
        // CONTEXT (Fixes "You" -> "Python")
        .arg("--prompt").arg("install software python nodejs docker rust go java kubernetes vscode git")
        // FILE (Using -f Flag is CRITICAL when mixing flags)
        .arg("-f").arg(&wav_str)
        .output();

    // Cleanup
    let _ = remove_file(&safe_wav_path);

    match output {
        Ok(out) => {
            if !out.status.success() {
                let stderr = String::from_utf8_lossy(&out.stderr);
                return Err(format!("Engine Error: {}", stderr));
            }
            
            let raw_text = String::from_utf8_lossy(&out.stdout);
            let clean_text = raw_text.lines().map(|l| l.trim()).collect::<Vec<_>>().join(" ");
            
            // 7. HALLUCINATION FILTER
            let lower = clean_text.to_lowercase();
            // If it's just "you" or subtitles noise, treat as silence.
            if clean_text.is_empty() || lower == "you" || lower == "." || lower == "subtitles" {
                return Err("No speech detected (Ignored noise)".into());
            }
            Ok(clean_text)
        }
        Err(e) => Err(format!("Launch failed: {}", e))
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            whisper_transcribe_wav
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}