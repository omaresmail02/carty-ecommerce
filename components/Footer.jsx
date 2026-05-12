"use client";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  ArrowRight,
} from "lucide-react";
import StoreLogo from "./StoreLogo";

const Footer = () => {
  const linkSections = [
    {
      title: "COMPANY",
      links: [
        { text: "Home", path: "/" },
        { text: "Privacy Policy", path: "/privacy" },
        { text: "Become Plus Member", path: "/pricing" },
        { text: "Create Your Store", path: "/create-store" },
      ],
    },
    {
      title: "CONTACT",
      links: [
        {
          text: "+1-212-456-7890",
          path: "tel:+12124567890",
          icon: Phone,
          label: "Call us at +1-212-456-7890",
        },
        {
          text: "contact@example.com",
          path: "mailto:contact@example.com",
          icon: Mail,
          label: "Send us an email at contact@example.com",
        },
        {
          text: "794 Francisco, CA 94102",
          path: "https://maps.google.com",
          icon: MapPin,
          label: "View our location on Google Maps",
        },
      ],
    },
  ];

  const socialIcons = [
    {
      Icon: Facebook,
      link: "#",
      color: "hover:text-blue-600",
      name: "Facebook",
    },
    {
      Icon: Instagram,
      link: "#",
      color: "hover:text-pink-600",
      name: "Instagram",
    },
    { Icon: Twitter, link: "#", color: "hover:text-sky-500", name: "Twitter" },
    {
      Icon: Linkedin,
      link: "#",
      color: "hover:text-blue-700",
      name: "LinkedIn",
    },
  ];

  return (
    <footer
      className="w-full bg-slate-50  border-t border-slate-200"
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-12 py-16">
          <div className="flex-1 space-y-6">
            <StoreLogo />
            <p className="max-w-md text-slate-500 leading-relaxed text-sm">
              Your ultimate destination for the latest innovation. We curate the
              smartest products to enhance your lifestyle, from premium audio to
              high-performance computing.
            </p>

            <nav
              className="flex items-center gap-3 pt-2"
              aria-label="Social media links"
            >
              {socialIcons.map(({ Icon, link, color, name }, i) => (
                <Link
                  href={link}
                  key={i}
                  aria-label={`Follow us on ${name}`}
                  className={`flex items-center justify-center w-10 h-10 bg-white border border-slate-200 text-slate-400 ${color} hover:border-current hover:shadow-sm transition-all rounded-xl`}
                >
                  <Icon size={18} aria-hidden="true" focusable="false" />
                </Link>
              ))}
            </nav>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:w-[60%]">
            {linkSections.map((section, index) => (
              <nav
                key={index}
                className="space-y-5"
                aria-labelledby={`footer-section-${index}`}
              >
                <h3
                  id={`footer-section-${index}`}
                  className="text-xs font-black text-slate-900 uppercase tracking-widest"
                >
                  {section.title}
                </h3>
                <ul className="space-y-3">
                  {section.links.map((link, i) => (
                    <li key={i}>
                      <Link
                        href={link.path}
                        aria-label={link.label || undefined}
                        className="group flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                      >
                        {link.icon && (
                          <link.icon
                            size={14}
                            aria-hidden="true"
                            focusable="false"
                            className="text-slate-400 group-hover:text-blue-500"
                          />
                        )}
                        <span>{link.text}</span>
                        {section.title === "COMPANY" && (
                          <ArrowRight
                            size={12}
                            aria-hidden="true"
                            focusable="false"
                            className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-blue-500"
                          />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
