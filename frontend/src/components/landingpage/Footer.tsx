import logo from '../../assets/logo.png'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const links = {
    Product: [
      { name: 'Screening', href: '#hero' },
      { name: 'AI Analysis', href: '#product' },
      { name: 'Explainability', href: '#explainable-ai' },
      { name: 'Patient Management', href: '#workflow' }
    ],
    Platform: [
      { name: 'For Clinics', href: '#workflow' },
      { name: 'For Hospitals', href: '#workflow' },
      { name: 'Administration', href: '#workflow' },
      { name: 'Security & HIPAA', href: '#cta-section' }
    ],
    Company: [
      { name: 'About RetinaSight', href: '#about' },
      { name: 'Contact support', href: '#' }
    ],
    Legal: [
      { name: 'Privacy Policy', href: '#' },
      { name: 'Terms of Service', href: '#' }
    ]
  }

  return (
    <footer className="bg-deepNavy text-paleBlue/85 border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 text-left mb-12">
          
          {/* Brand Col (2 cols span) */}
          <div className="lg:col-span-2 space-y-4">
            <a href="#" className="flex items-center gap-2.5 text-white group">
              <img src={logo} alt="RetinaSight Logo" className="w-12 h-12 object-contain shrink-0" />
              <span className="font-heading font-bold text-lg tracking-tight text-white">
                Retina<span className="text-softCyan">Sight</span>
              </span>
            </a>
            <p className="text-[12px] text-paleBlue/60 leading-relaxed max-w-sm">
              AI-assisted clinical decision-support platform for diabetic retinopathy screening. Designed to integrate retinal image upload, severity classification, and Grad-CAM explainability into standard clinical protocols.
            </p>
          </div>

          {/* Links Cols */}
          <div>
            <h5 className="text-[12px] font-bold uppercase tracking-wider text-white mb-4">Product</h5>
            <ul className="space-y-2.5 text-[12px]">
              {links.Product.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-paleBlue/70 hover:text-white transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="text-[12px] font-bold uppercase tracking-wider text-white mb-4">Platform</h5>
            <ul className="space-y-2.5 text-[12px]">
              {links.Platform.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-paleBlue/70 hover:text-white transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="text-[12px] font-bold uppercase tracking-wider text-white mb-4">Company</h5>
            <ul className="space-y-2.5 text-[12px]">
              {links.Company.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-paleBlue/70 hover:text-white transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="text-[12px] font-bold uppercase tracking-wider text-white mb-4">Legal</h5>
            <ul className="space-y-2.5 text-[12px]">
              {links.Legal.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-paleBlue/70 hover:text-white transition-colors">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Separator */}
        <div className="h-px bg-white/5 w-full my-8" />

        {/* Disclaimer & Copyright */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left text-[11px] text-paleBlue/55 leading-normal">
          <div className="lg:col-span-8 border-l border-white/10 pl-4 py-0.5">
            <strong>Clinical Disclaimer:</strong> RetinaSight is an AI-assisted clinical decision-support platform. Outputs, visual attention maps, and severity classifications are provided to assist clinical tracking and diagnostic reviews. They should be reviewed by qualified ophthalmologists or healthcare professionals and must not be used as a standalone diagnostic determination.
          </div>
          <div className="lg:col-span-4 flex flex-col justify-center items-start lg:items-end gap-1 font-mono text-[10px]">
            <span>&copy; {currentYear} RetinaSight Platform.</span>
            <span>All rights reserved. v1.4.2-enterprise</span>
          </div>
        </div>

      </div>
    </footer>
  )
}
