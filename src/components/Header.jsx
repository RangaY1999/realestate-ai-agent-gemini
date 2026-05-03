import './Header.css'

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="brand-mark">RE</div>
          <div>
            <h1 className="brand-name">Estate<em>IQ</em></h1>
            <p className="brand-tagline">AI-powered property intelligence</p>
          </div>
        </div>
        <nav className="header-nav">
          <span className="nav-badge">Beta</span>
        </nav>
      </div>
      <div className="header-rule" />
    </header>
  )
}
