import React from 'react';
import { Brain, Github, Twitter, Linkedin, Mail } from 'lucide-react';

const currentYear = new Date().getFullYear();
const footerLinks = {
  Product: [
    { name: 'EDA Studio', href: '#' },
    { name: 'Model Builder', href: '#' },
    { name: 'Prediction Studio', href: '#' },
    { name: 'API Documentation', href: '#' },
  ],
  Company: [
    { name: 'About Us', href: '#' },
    { name: 'Careers', href: '#' },
    { name: 'Press', href: '#' },
    { name: 'Partners', href: '#' },
  ],
  Legal: [
    { name: 'Privacy Policy', href: '#' },
    { name: 'Terms of Service', href: '#' },
    { name: 'Cookie Policy', href: '#' },
    { name: 'GDPR', href: '#' },
  ],
  Resources: [
    { name: 'Documentation', href: '#' },
    { name: 'Tutorials', href: '#' },
    { name: 'Blog', href: '#' },
    { name: 'Support', href: '#' },
  ],
};
const socialLinks = [
  { icon: Github, href: '#', label: 'GitHub' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
  { icon: Mail, href: '#', label: 'Email' },
];

export default function Footer() {
  return (
    <footer className="bg-dark-bg-end mt-16 text-text-secondary px-8 py-10 animate-fadeInUp">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-10 border-b border-dark-accent-2 pb-6">
        {Object.entries(footerLinks).map(([section, links]) => (
          <div key={section}>
            <h4 className="text-lg text-accent-gold font-bold mb-2">{section}</h4>
            <ul>
              {links.map(link => (
                <li key={link.name}>
                  <a href={link.href} className="hover:text-accent-gold transition">{link.name}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-between items-center max-w-6xl mx-auto">
        <div className="flex items-center gap-3 text-accent-gold">
          <Brain size={24} />
          <span>ML Studio © {currentYear}</span>
        </div>
        <div className="flex gap-5">
          {socialLinks.map(({ icon: Icon, href, label }) => (
            <a key={label} href={href} aria-label={label} className="hover:text-accent-gold transition">
              <Icon size={20} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
