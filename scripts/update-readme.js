const fs = require('fs');
const file = 'd:\\omnilogistics-core\\README-es.md';
let text = fs.readFileSync(file, 'utf8');

// Remover emojis
text = text.replace(/[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{2B50}\u{23F0}-\u{23FA}]/gu, '');
text = text.replace(/[📸🚚⚠️📋🎯🏗️🛠️🚀📱🖥️📊📌🎬🤝❌📚📄🙏]/g, '');
text = text.replace(/\uFE0F/g, ''); 

// Limpiar espacios dobles
text = text.replace(/##  /g, '## ');

// Reemplazar aviso de prototipo
const demoRegex = /> \*\* PROYECTO DEMOSTRATIVO \/ PROTOTIPO\*\*[\s\S]*?cambiar sin previo aviso\./;
const newDemo = `> **Aviso de Proyecto**\n>\n> Este proyecto es una prueba de concepto arquitectónica desarrollada para demostrar la implementación de Clean Architecture, patrones de diseño avanzados y tecnologías modernas de desarrollo full-stack en entornos distribuidos.\n>\n> **Estado Actual:** El módulo core y las APIs principales están estructuradas para ilustrar flujos reales y prácticas de ingeniería, sirviendo como una referencia técnica sólida (no como un producto MVP final).`;
text = text.replace(demoRegex, newDemo);

text = text.replace(/- \*\*Showcase técnico\*\* para portfolio profesional/g, `- **Demostración técnica** de capacidades y decisiones de arquitectura de software`);

// Reemplazar sección de capturas
const screenshotSection = `## Screenshots\n\nA continuación se presentan algunas vistas de la plataforma:\n\n### Aplicación Móvil\n- **Inicio de Sesión**: ![Login](screenshots/mobile/login.jpeg)\n- **Inicio Pasajero**: ![Inicio Usuario](screenshots/mobile/Inicio-usuario.jpeg)\n- **Registro**: ![Registro](screenshots/mobile/Registro-pasajero.jpeg)\n- **Solicitar Viaje**: ![Escoger Vehiculo](screenshots/mobile/Escojer-vehiculo.jpeg)\n- **En Ruta**: ![Ruta iniciada](screenshots/mobile/Ruta-iniciada.jpeg)\n- **Inicio Conductor**: ![Inicio Conductor](screenshots/mobile/Inicio-Conductor.jpeg)\n- **Ganancias**: ![Ganancias](screenshots/mobile/Ganacias-conductor.jpeg)\n\n### Dashboard Administrativo\n- **Resumen Estadístico**: ![Dashboard](screenshots/admin/Admin1.png)\n- **Gestión de Usuarios**: ![Gestión](screenshots/admin/Admin2.png)\n- **Monitor de Viajes**: ![Viajes](screenshots/admin/Admin3.png)\n`;

text = text.replace(/## Screenshots[\s\S]*?(?=---\s*## Video Demostrativo)/i, screenshotSection + '\n');

fs.writeFileSync(file, text);
console.log("README-es.md updated successfully!");
