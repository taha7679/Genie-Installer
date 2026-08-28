import { LeLoLogo } from "./lelo-logo"

export function Footer() {
  return (
    <footer className="bg-black border-t border-cyan-500/20 py-12 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="text-2xl font-bold text-cyan-400 tracking-wider mb-4">◆ GENIE</div>
            <p className="text-cyan-100/70 mb-4 max-w-md">
              AI-powered software installation for developers, teams, and enterprises. Voice control meets automation.
            </p>
            <p className="text-sm text-cyan-300/50">Powered by advanced AI & real-time tracking</p>
          </div>

          <div>
            <h3 className="font-semibold text-cyan-300 mb-4">Product</h3>
            <ul className="space-y-2 text-cyan-100/70 hover:text-cyan-300">
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  Capabilities
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  Security
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  API
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-cyan-300 mb-4">Company</h3>
            <ul className="space-y-2 text-cyan-100/70">
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-cyan-300 transition-colors">
                  Careers
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/50">
          <p>&copy; 2024 LeLo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
