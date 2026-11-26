import { useEffect, useState } from 'react';
import { MAP_DIMENSIONS } from '../data/routes';

const FALLBACK_BASE_MAP = '/assets/aistudio/Salas_A_f3f8966b.png';

/**
 * Generates a clean, route-free campus base map (846x1026) in memory by
 * compositing the clean areas of three aligned campus map PNGs.
 * Falls back cleanly to the primary map PNG if canvas loading fails.
 */
export function useCleanCampusMap(): string {
  const [cleanMapUrl, setCleanMapUrl] = useState<string>(FALLBACK_BASE_MAP);

  useEffect(() => {
    let cancelled = false;

    const loadImage = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load ${src}`));
        img.src = src;
      });

    Promise.all([
      loadImage('/assets/aistudio/Salas_A_f3f8966b.png'),
      loadImage('/assets/aistudio/Salas_L_a8970712.png'),
      loadImage('/assets/aistudio/Casa_Estudiantil_14fe8580.png'),
    ])
      .then(([salasA, salasL, casaEstudiantil]) => {
        if (cancelled) return;

        const canvas = document.createElement('canvas');
        canvas.width = MAP_DIMENSIONS.width;
        canvas.height = MAP_DIMENSIONS.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 1. Start with Salas A (left side & west Cienfuegos are clean)
        ctx.drawImage(salasA, 0, 0);

        // 2. Patch central/north/east campus (x >= 250, y <= 940) from Salas L
        //    which has zero lines inside Campus Central/Norte/East
        ctx.drawImage(
          salasL,
          250,
          0,
          MAP_DIMENSIONS.width - 250,
          940,
          250,
          0,
          MAP_DIMENSIONS.width - 250,
          940
        );

        // 3. Patch bottom-right Alameda sidewalk (x >= 505, y >= 935) from Casa Estudiantil
        ctx.drawImage(
          casaEstudiantil,
          505,
          935,
          MAP_DIMENSIONS.width - 505,
          MAP_DIMENSIONS.height - 935,
          505,
          935,
          MAP_DIMENSIONS.width - 505,
          MAP_DIMENSIONS.height - 935
        );

        // 4. Patch bottom-center entrance strip (x: 420..505, y: 940..985) cleanly from Salas A
        //    except keep the subtle Metro Los Héroes sidewalk clean from Salas L/A
        //    (In Salas A, x: 480..505 has the vertical blue line; in Salas L, x: 495..530 is clean)
        ctx.drawImage(
          salasA,
          250,
          940,
          230,
          MAP_DIMENSIONS.height - 940,
          250,
          940,
          230,
          MAP_DIMENSIONS.height - 940
        );

        const dataUrl = canvas.toDataURL('image/png');
        if (!cancelled) {
          setCleanMapUrl(dataUrl);
        }
      })
      .catch(() => {
        // Keep fallback URL silently
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return cleanMapUrl;
}
