/**
 * KEVIN CP - Portfolio Configuration
 * Edit file ini untuk mengubah data portofolio
 */

const CONFIG = {
    // ===== DATA PRIBADI =====
    name: "KEVIN CP",
    role: "Fullstack Developer & 3D Architect",
    description: "Menciptakan pengalaman digital imersif dengan kode presisi. Spesialisasi dalam pengembangan web interaktif, manajemen server, dan teknologi 3D/WebGL.",
    avatar: "https://files.catbox.moe/530hdg.jpg",
    
    // ===== SOCIAL MEDIA =====
    socials: {
        whatsapp: {
            number: "6282313746307",
            label: "WhatsApp",
            icon: "fa-brands fa-whatsapp",
            color: "#25D366"
        },
        instagram: {
            url: "https://instagram.com/kevin_ozi9",
            label: "Instagram", 
            icon: "fa-brands fa-instagram",
            color: "#E1306C"
        },
        github: {
            url: "https://github.com/-",
            label: "GitHub",
            icon: "fa-brands fa-github",
            color: "#ffffff"
        },
        email: {
            address: "kevinelson795@gmail.com",
            label: "Email",
            icon: "fa-solid fa-envelope",
            color: "#00ffff"
        }
    },

    // ===== SKILLS (5 per slide) =====
    // icon: FontAwesome class | color: hex color for icon | category: grouping
    skills: [
        // 💻 PROGRAMMING
        { name: "JavaScript", level: 95, icon: "fa-brands fa-js", color: "#f7df1e", category: "code" },
        { name: "PHP", level: 90, icon: "fa-brands fa-php", color: "#777bb4", category: "code" },
        { name: "Python", level: 75, icon: "fa-brands fa-python", color: "#3776ab", category: "code" },
        { name: "TypeScript", level: 80, icon: "fa-solid fa-code", color: "#3178c6", category: "code" },
        { name: "SQL", level: 88, icon: "fa-solid fa-database", color: "#00758f", category: "code" },
        
        // 🎨 FRONTEND
        { name: "HTML5", level: 98, icon: "fa-brands fa-html5", color: "#e34c26", category: "frontend" },
        { name: "CSS3", level: 95, icon: "fa-brands fa-css3-alt", color: "#563d7c", category: "frontend" },
        { name: "React JS", level: 85, icon: "fa-brands fa-react", color: "#61dafb", category: "frontend" },
        { name: "Three.js", level: 82, icon: "fa-solid fa-cube", color: "#00ffff", category: "frontend" },
        { name: "TailwindCSS", level: 90, icon: "fa-brands fa-css3-alt", color: "#06b6d4", category: "frontend" },
        
        // 🔧 INFRASTRUCTURE
        { name: "cPanel", level: 95, icon: "fa-solid fa-server", color: "#ff9900", category: "infra" },
        { name: "Linux Server", level: 85, icon: "fa-brands fa-linux", color: "#ffffff", category: "infra" },
        { name: "Nginx", level: 80, icon: "fa-solid fa-network-wired", color: "#009639", category: "infra" },
        { name: "Docker", level: 70, icon: "fa-brands fa-docker", color: "#2496ed", category: "infra" },
        { name: "Git", level: 92, icon: "fa-brands fa-git-alt", color: "#f05032", category: "infra" },
        
        // 🚀 DEPLOYMENT
        { name: "Vercel", level: 95, icon: "fa-solid fa-triangle-exclamation", color: "#ffffff", category: "deploy" },
        { name: "Netlify", level: 90, icon: "fa-solid fa-cloud", color: "#00c7b7", category: "deploy" },
        { name: "cPanel Hosting", level: 93, icon: "fa-solid fa-globe", color: "#ff6b6b", category: "deploy" },
        { name: "Domain Mgmt", level: 88, icon: "fa-solid fa-link", color: "#4ecdc4", category: "deploy" },
        { name: "SSL/TLS", level: 85, icon: "fa-solid fa-lock", color: "#ffd93d", category: "deploy" }
    ],

    // ===== STATISTICS CONFIG =====
    stats: {
        enabled: true,
        apiEndpoint: "/api/stats",
        trackVisitors: true,
        trackPages: true,
        updateInterval: 30000 // 30 seconds
    },

    // ===== WEBSITE META =====
    meta: {
        title: "KEVIN CP | Portfolio 3D",
        description: "Portfolio interaktif 3D/4D dengan teknologi terkini",
        domain: "nelson.com/id/net",
        keywords: ["portfolio", "3d", "web developer", "kevin cp", "threejs"]
    }
};

// Export untuk browser & Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}