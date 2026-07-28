import { ImageVisualStyle } from '../types';

/**
 * Converts an SVG data URL, local image, or remote HTTPS photo URL into a PNG base64 data URL using HTML Canvas.
 * This ensures compatibility with jsPDF's doc.addImage requirement for PNG/JPEG streams.
 */
export async function convertSvgToPngDataUrl(
  imageUrl: string,
  width = 800,
  height = 600
): Promise<string> {
  if (typeof window === 'undefined' || !imageUrl) return imageUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const png = canvas.toDataURL('image/png');
          resolve(png);
        } else {
          resolve(imageUrl);
        }
      } catch (err) {
        console.warn('Canvas image conversion warning (CORS or canvas issue):', err);
        resolve(imageUrl);
      }
    };

    img.onerror = (err) => {
      console.warn('Image load error during conversion:', err);
      resolve(imageUrl);
    };

    img.src = imageUrl;
  });
}

/**
 * Curated list of high quality, real Unsplash photos categorized by popular eBook niches/topics.
 */
export const STOCK_PHOTOS_BY_CATEGORY: Record<string, string[]> = {
  business: [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&auto=format&fit=crop&q=80', // Team collaboration
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&auto=format&fit=crop&q=80', // Business analytics
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=900&auto=format&fit=crop&q=80', // Executive meeting
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=900&auto=format&fit=crop&q=80', // Professional suit
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=900&auto=format&fit=crop&q=80', // Modern office work
  ],
  health: [
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=900&auto=format&fit=crop&q=80', // Gym workout
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=900&auto=format&fit=crop&q=80', // Healthy fresh food
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900&auto=format&fit=crop&q=80', // Yoga & Mindful meditation
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=900&auto=format&fit=crop&q=80', // Wellness exercise
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=900&auto=format&fit=crop&q=80', // Active athlete
  ],
  tech: [
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&auto=format&fit=crop&q=80', // AI & Technology
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900&auto=format&fit=crop&q=80', // Coding & Matrix
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&auto=format&fit=crop&q=80', // Microchips & Innovation
    'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=900&auto=format&fit=crop&q=80', // Modern laptop workstation
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&auto=format&fit=crop&q=80', // Futuristic neon digital art
  ],
  finance: [
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=900&auto=format&fit=crop&q=80', // Finance charts & growth
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=900&auto=format&fit=crop&q=80', // Stock market trading
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=900&auto=format&fit=crop&q=80', // Investment pig bank & plant
    'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=900&auto=format&fit=crop&q=80', // Modern banking mobile app
  ],
  lifestyle: [
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=900&auto=format&fit=crop&q=80', // Coffee, notebook & desk
    'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=900&auto=format&fit=crop&q=80', // Planning & Checklist
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=900&auto=format&fit=crop&q=80', // Open book & reading
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&auto=format&fit=crop&q=80', // Writing in notebook
  ],
};

/**
 * Helper to get a high quality real photo URL based on a topic string.
 */
export function getRealStockPhotoUrl(topic = '', index = 0): string {
  const t = topic.toLowerCase();
  let category = 'lifestyle';

  if (t.includes('venda') || t.includes('negócio') || t.includes('market') || t.includes('empresa') || t.includes('sucesso') || t.includes('carreira')) {
    category = 'business';
  } else if (t.includes('saúde') || t.includes('saude') || t.includes('fit') || t.includes('treino') || t.includes('comida') || t.includes('nutri') || t.includes('corpo')) {
    category = 'health';
  } else if (t.includes('tech') || t.includes('ia') || t.includes('codigo') || t.includes('progra') || t.includes('futuro') || t.includes('digital') || t.includes('software')) {
    category = 'tech';
  } else if (t.includes('dinheiro') || t.includes('finan') || t.includes('invest') || t.includes('cripto') || t.includes('lucro')) {
    category = 'finance';
  }

  const list = STOCK_PHOTOS_BY_CATEGORY[category] || STOCK_PHOTOS_BY_CATEGORY.lifestyle;
  return list[index % list.length];
}

/**
 * Generates high quality, styled SVG artwork data URLs for eBook covers and chapter illustrations.
 */
export function generateStyledArtworkSVG(
  title: string,
  style: ImageVisualStyle = '3d-render',
  type: 'cover' | 'chapter',
  chapterNum?: number
): string {
  const width = type === 'cover' ? 800 : 600;
  const height = type === 'cover' ? 1060 : 400;

  // Style-specific color themes and SVG elements
  let backgroundGrad = '';
  let accents = '';

  switch (style) {
    case 'photorealistic':
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0284c7" />
            <stop offset="50%" stop-color="#0f172a" />
            <stop offset="100%" stop-color="#0369a1" />
          </linearGradient>
          <radialGradient id="light" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <circle cx="${width / 2}" cy="${height / 3}" r="220" fill="url(#light)" />
        <rect x="30" y="30" width="${width - 60}" height="${height - 60}" rx="20" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
        <g opacity="0.3">
          <circle cx="${width / 2}" cy="${height / 2}" r="160" fill="none" stroke="#38bdf8" stroke-width="6" stroke-dasharray="16 12"/>
          <circle cx="${width / 2}" cy="${height / 2}" r="110" fill="none" stroke="#e0f2fe" stroke-width="3"/>
        </g>
      `;
      break;

    case 'cartoonish':
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f43f5e" />
            <stop offset="50%" stop-color="#fb7185" />
            <stop offset="100%" stop-color="#e11d48" />
          </linearGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <circle cx="120" cy="140" r="100" fill="#fef08a" opacity="0.85" />
        <circle cx="${width - 120}" cy="${height - 120}" r="140" fill="#38bdf8" opacity="0.75" />
        <path d="M 0,${height} Q ${width / 2},${height - 160} ${width},${height}" fill="#10b981" opacity="0.9"/>
        <rect x="30" y="30" width="${width - 60}" height="${height - 60}" rx="24" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="18 12"/>
      `;
      break;

    case 'abstract':
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#312e81" />
            <stop offset="50%" stop-color="#581c87" />
            <stop offset="100%" stop-color="#831843" />
          </linearGradient>
          <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f43f5e" />
            <stop offset="100%" stop-color="#fbbf24" />
          </linearGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <path d="M -50 150 Q 200 -50 ${width + 50} 250 T 200 ${height + 50}" fill="none" stroke="url(#accent)" stroke-width="45" opacity="0.7"/>
        <circle cx="${width * 0.7}" cy="${height * 0.45}" r="130" fill="#a855f7" opacity="0.45"/>
        <polygon points="120,80 260,40 190,200" fill="#f59e0b" opacity="0.6"/>
      `;
      break;

    case 'minimalist':
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="100%" stop-color="#e2e8f0" />
          </linearGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <rect x="40" y="40" width="${width - 80}" height="${height - 80}" rx="12" fill="none" stroke="#0f172a" stroke-width="2"/>
        <circle cx="${width / 2}" cy="${height / 2 - 30}" r="90" fill="none" stroke="#0284c7" stroke-width="3"/>
        <line x1="${width / 2 - 140}" y1="${height / 2 + 70}" x2="${width / 2 + 140}" y2="${height / 2 + 70}" stroke="#0f172a" stroke-width="2"/>
      `;
      break;

    case 'cyberpunk':
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#050515" />
            <stop offset="50%" stop-color="#0f172a" />
            <stop offset="100%" stop-color="#1e1b4b" />
          </linearGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <path d="M 0,0 L ${width},${height}" stroke="#06b6d4" stroke-width="2.5" opacity="0.5"/>
        <path d="M ${width},0 L 0,${height}" stroke="#ec4899" stroke-width="2.5" opacity="0.5"/>
        <rect x="25" y="25" width="${width - 50}" height="${height - 50}" fill="none" stroke="#06b6d4" stroke-width="2"/>
        <polygon points="${width / 2 - 110},${height / 2 - 60} ${width / 2 + 110},${height / 2 - 60} ${width / 2},${height / 2 + 90}" fill="#ec4899" opacity="0.35" stroke="#ec4899" stroke-width="3"/>
      `;
      break;

    case 'flat-art':
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0284c7" />
            <stop offset="100%" stop-color="#075985" />
          </linearGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <circle cx="${width / 2}" cy="${height / 2 - 30}" r="140" fill="#38bdf8" opacity="0.35"/>
        <rect x="${width / 2 - 170}" y="${height / 2 + 20}" width="340" height="110" rx="16" fill="#0f172a" opacity="0.85"/>
      `;
      break;

    case '3d-render':
    default:
      backgroundGrad = `
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0f172a" />
            <stop offset="50%" stop-color="#1e1b4b" />
            <stop offset="100%" stop-color="#312e81" />
          </linearGradient>
          <radialGradient id="sphere" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#818cf8" />
            <stop offset="50%" stop-color="#4f46e5" />
            <stop offset="100%" stop-color="#1e1b4b" />
          </radialGradient>
        </defs>
      `;
      accents = `
        <rect width="100%" height="100%" fill="url(#bg)" />
        <circle cx="${width / 2}" cy="${type === 'cover' ? height / 2 - 80 : height / 2 - 30}" r="${type === 'cover' ? 160 : 110}" fill="url(#sphere)"/>
        <rect x="30" y="30" width="${width - 60}" height="${height - 60}" rx="20" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
      `;
      break;
  }

  const textColor = style === 'minimalist' ? '#0f172a' : '#ffffff';
  const tagColor = style === 'minimalist' ? '#0284c7' : '#38bdf8';

  const cleanTitle = title.replace(/[<>&"]/g, '');
  const displayLabel = type === 'cover' ? 'EBOOK IA FACILITLYING' : `CAPÍTULO ${chapterNum || 1}`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      ${backgroundGrad}
      ${accents}
      <text x="${width / 2}" y="${type === 'cover' ? 110 : 70}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="${tagColor}" text-anchor="middle" letter-spacing="3">
        ${displayLabel}
      </text>
      <text x="${width / 2}" y="${type === 'cover' ? height / 2 + 130 : height / 2 + 40}" font-family="Arial, sans-serif" font-size="${type === 'cover' ? 26 : 18}" font-weight="bold" fill="${textColor}" text-anchor="middle">
        <tspan x="${width / 2}" dy="0">${cleanTitle.slice(0, 32)}</tspan>
        ${cleanTitle.length > 32 ? `<tspan x="${width / 2}" dy="32">${cleanTitle.slice(32, 65)}</tspan>` : ''}
      </text>
      <text x="${width / 2}" y="${height - 40}" font-family="Arial, sans-serif" font-size="12" fill="${textColor}" opacity="0.8" text-anchor="middle">
        FACILITLYING • ESTILO VISUAL: ${style.toUpperCase()}
      </text>
    </svg>
  `.trim();

  const encoded = encodeURIComponent(svg);
  return `data:image/svg+xml;utf8,${encoded}`;
}

