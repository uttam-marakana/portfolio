import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaWhatsapp,
  FaGlobe,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { useSiteContent } from "../context/siteContent-context";

const socialIcons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  email: FaEnvelope,
  whatsapp: FaWhatsapp,
};

export default function SocialLinks() {
  const { content } = useSiteContent();

  return (
    <motion.div
      className="flex justify-center lg:justify-start gap-4 text-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut", staggerChildren: 0.2 }}
    >
      {content.site.socialLinks.map((item) => {
        const Icon = socialIcons[item.platform] ?? FaGlobe;
        const external = /^https?:\/\//i.test(item.href);

        return (
          <motion.a
            key={item.platform}
            href={item.href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-(--line-soft) bg-white/8 text-(--text-1) hover:-translate-y-1"
            aria-label={item.label}
            whileHover={{ scale: 1.1 }}
          >
            <Icon />
          </motion.a>
        );
      })}
    </motion.div>
  );
}
