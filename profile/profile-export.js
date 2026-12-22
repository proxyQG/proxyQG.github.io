// ==========================================================================
// PROXYQG — EXPORT CARTE COLLECTOR HD PNG (CANVAS 2D NATIF • CHARGEMENT LAZY)
// ==========================================================================
(function () {
    function roundRectPath(ctx, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
    }

    function chamferRectPath(ctx, x, y, w, h, r, cut) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x + cut, y + h, r);
        ctx.lineTo(x + cut, y + h);
        ctx.lineTo(x, y + h - cut);
        ctx.arcTo(x, y, x + r, y, r);
        ctx.closePath();
    }

    function hexToRgba(hex, alpha) {
        const clean = String(hex || '#d7f70c').replace('#', '');
        const full = clean.length === 3
            ? clean.split('').map(c => c + c).join('')
            : clean.padEnd(6, '0').slice(0, 6);
        const n = parseInt(full, 16);
        const r = (n >> 16) & 255;
        const g = (n >> 8) & 255;
        const b = n & 255;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function loadImg(src) {
        return new Promise((resolve) => {
            if (!src) { resolve(null); return; }
            const img = new Image();
            if (/^https?:/i.test(window.location.protocol)) {
                img.crossOrigin = 'anonymous';
            }
            img.decoding = 'async';
            img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
            img.onerror = () => resolve(null);
            img.src = src;
        });
    }

    function drawImageCoverTop(ctx, img, x, y, w, h) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!iw || !ih) return;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = x + (w - dw) / 2;
        const dy = y;
        ctx.drawImage(img, dx, dy, dw, dh);
    }

    function fitText(ctx, text, maxW) {
        const str = String(text || '');
        if (ctx.measureText(str).width <= maxW) return str;
        let out = str;
        while (out.length > 1 && ctx.measureText(out + '…').width > maxW) {
            out = out.slice(0, -1);
        }
        return out + '…';
    }

    function drawUidBarcode(ctx, uid, x, y, w, h, color) {
        const clean = String(uid || '').replace(/\D/g, '');
        if (!clean) return;
        let seed = 2166136261;
        for (let i = 0; i < clean.length; i++) {
            seed ^= clean.charCodeAt(i);
            seed = Math.imul(seed, 16777619) >>> 0;
        }
        const bars = 26;
        const step = w / bars;
        ctx.save();
        ctx.fillStyle = color;
        for (let i = 0; i < bars; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const isGuard = i === 0 || i === 1 || i === bars - 1 || i === bars - 2;
            const bw = isGuard ? step * 0.56 : ((seed & 3) === 0 ? step * 0.72 : ((seed & 1) ? step * 0.44 : step * 0.28));
            const bh = isGuard ? h : h * (0.68 + ((seed >>> 4) % 32) / 100);
            ctx.globalAlpha = isGuard ? 0.78 : (0.28 + ((seed >>> 10) % 52) / 100);
            ctx.fillRect(x + i * step, y + (h - bh) / 2, bw, bh);
        }
        ctx.restore();
    }

    function drawSplashMasked(ctx, splashImg, cardX, cardY, cardW, cardH) {
        const iw = splashImg.naturalWidth;
        const ih = splashImg.naturalHeight;
        if (!iw || !ih) return;

        const off = document.createElement('canvas');
        off.width = cardW;
        off.height = cardH;
        const octx = off.getContext('2d');

        const targetH = cardH * 1.18;
        const scale = Math.max((cardW * 0.58) / iw, targetH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = cardW - dw * 0.86;
        const dy = -cardH * 0.05;

        octx.drawImage(splashImg, dx, dy, dw, dh);

        octx.globalCompositeOperation = 'destination-in';
        const hGrad = octx.createLinearGradient(cardW * 0.22, 0, cardW * 0.88, 0);
        hGrad.addColorStop(0, 'rgba(0,0,0,0)');
        hGrad.addColorStop(0.45, 'rgba(0,0,0,0.45)');
        hGrad.addColorStop(1, 'rgba(0,0,0,0.92)');
        octx.fillStyle = hGrad;
        octx.fillRect(0, 0, cardW, cardH);

        octx.globalCompositeOperation = 'destination-in';
        const vGrad = octx.createLinearGradient(0, 0, 0, cardH);
        vGrad.addColorStop(0, 'rgba(0,0,0,0.95)');
        vGrad.addColorStop(0.72, 'rgba(0,0,0,0.62)');
        vGrad.addColorStop(1, 'rgba(0,0,0,0.14)');
        octx.fillStyle = vGrad;
        octx.fillRect(0, 0, cardW, cardH);

        ctx.save();
        ctx.globalAlpha = 0.56;
        ctx.drawImage(off, cardX, cardY);
        ctx.restore();
    }

    async function renderProxyLicensePNG(payload) {
        const {
            pseudo,
            uid,
            formattedUid,
            region,
            circleId,
            tag,
            avatar,
            accent,
            favAgents,
            labels
        } = payload;

        const favs = Array.isArray(favAgents) ? favAgents.slice(0, 6) : [];
        const hasFavs = favs.length > 0;
        const W = 1200;
        const H = hasFavs ? 680 : 465;

        try {
            await Promise.allSettled([
                document.fonts.load('italic 900 56px Montserrat'),
                document.fonts.load('800 18px Montserrat'),
                document.fonts.load('600 22px Inter'),
                document.fonts.ready
            ]);
        } catch (e) {}

        const [avatarImg, splashImg, ...favImgs] = await Promise.all([
            avatar ? loadImg(`assets/Agents/${encodeURIComponent(avatar)}.webp`) : Promise.resolve(null),
            avatar ? loadImg(`assets/splash/${encodeURIComponent(avatar)}.webp`) : Promise.resolve(null),
            ...favs.map(f => loadImg(`assets/Agents/${encodeURIComponent(f.name)}.webp`))
        ]);

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 1. Fond extérieur sombre + halo
        ctx.fillStyle = '#050609';
        ctx.fillRect(0, 0, W, H);

        const pad = 26;
        const cx = pad;
        const cy = pad;
        const cw = W - pad * 2;
        const ch = H - pad * 2;

        // Cadre extérieur dégradé
        ctx.save();
        ctx.shadowColor = hexToRgba(accent, 0.24);
        ctx.shadowBlur = 36;
        roundRectPath(ctx, cx, cy, cw, ch, 28);
        const borderGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
        borderGrad.addColorStop(0, hexToRgba(accent, 0.9));
        borderGrad.addColorStop(0.45, '#2b2f45');
        borderGrad.addColorStop(1, 'rgba(99, 102, 241, 0.72)');
        ctx.fillStyle = borderGrad;
        ctx.fill();
        ctx.restore();

        // Intérieur de la carte (clippé)
        const ix = cx + 2.5;
        const iy = cy + 2.5;
        const iw = cw - 5;
        const ih = ch - 5;

        ctx.save();
        roundRectPath(ctx, ix, iy, iw, ih, 26);
        ctx.clip();

        const bgGrad = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
        bgGrad.addColorStop(0, '#131624');
        bgGrad.addColorStop(0.58, '#0b0c12');
        bgGrad.addColorStop(1, '#07080d');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(ix, iy, iw, ih);

        // Halos radiaux
        const g1 = ctx.createRadialGradient(ix + iw * 0.12, iy + ih * 0.14, 10, ix + iw * 0.12, iy + ih * 0.14, iw * 0.55);
        g1.addColorStop(0, hexToRgba(accent, 0.22));
        g1.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g1;
        ctx.fillRect(ix, iy, iw, ih);

        const g2 = ctx.createRadialGradient(ix + iw * 0.9, iy + ih * 0.88, 10, ix + iw * 0.9, iy + ih * 0.88, iw * 0.48);
        g2.addColorStop(0, 'rgba(99, 102, 241, 0.18)');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g2;
        ctx.fillRect(ix, iy, iw, ih);

        // Trame diagonale subtile
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.024)';
        ctx.lineWidth = 1;
        for (let d = -ih; d < iw + ih; d += 22) {
            ctx.beginPath();
            ctx.moveTo(ix + d, iy);
            ctx.lineTo(ix + d - ih * 0.55, iy + ih);
            ctx.stroke();
        }
        ctx.restore();

        // Splash art fondu à droite
        if (splashImg) {
            drawSplashMasked(ctx, splashImg, ix, iy, iw, ih);
        }

        // Filigrane géant
        ctx.save();
        ctx.font = 'italic 900 118px Montserrat, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(pseudo || 'PROXYQG').toUpperCase(), ix + iw - 24, iy + ih * 0.44);
        ctx.restore();

        // Repères d'angles HUD
        ctx.save();
        ctx.strokeStyle = hexToRgba(accent, 0.55);
        ctx.lineWidth = 2;
        const m = 16;
        const len = 18;
        [[ix + m, iy + m, 1, 1], [ix + iw - m, iy + m, -1, 1], [ix + m, iy + ih - m, 1, -1], [ix + iw - m, iy + ih - m, -1, -1]].forEach(([px, py, sx, sy]) => {
            ctx.beginPath();
            ctx.moveTo(px, py + sy * len);
            ctx.lineTo(px, py);
            ctx.lineTo(px + sx * len, py);
            ctx.stroke();
        });
        ctx.restore();

        const padX = ix + 44;
        const rightX = ix + iw - 44;

        // 2. En-tête HUD
        const topY = iy + 40;
        ctx.save();
        ctx.fillStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(padX + 6, topY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.font = '800 15px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#a1a1aa';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(labels.kicker, padX + 22, topY + 1);

        // Badges région + cercle à droite
        let cursorRight = rightX;
        if (circleId) {
            const cText = `${labels.circlePrefix} #${circleId}`;
            ctx.font = '900 14px ui-monospace, SFMono-Regular, Menlo, monospace';
            const tw = ctx.measureText(cText).width + 26;
            cursorRight -= tw;
            roundRectPath(ctx, cursorRight, topY - 15, tw, 30, 8);
            ctx.fillStyle = hexToRgba(accent, 0.16);
            ctx.fill();
            ctx.strokeStyle = hexToRgba(accent, 0.65);
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = accent;
            ctx.textAlign = 'center';
            ctx.fillText(cText, cursorRight + tw / 2, topY + 1);
            cursorRight -= 10;
        }
        if (region && region.code) {
            ctx.font = '900 14px ui-monospace, SFMono-Regular, Menlo, monospace';
            const rw = ctx.measureText(region.code).width + 26;
            cursorRight -= rw;
            roundRectPath(ctx, cursorRight, topY - 15, rw, 30, 8);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
            ctx.fill();
            ctx.strokeStyle = hexToRgba(region.color || '#ffffff', 0.55);
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = region.color || '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(region.code, cursorRight + rw / 2, topY + 1);
        }

        // Ligne séparatrice d'en-tête
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, topY + 26);
        ctx.lineTo(rightX, topY + 26);
        ctx.stroke();

        // 3. Bloc Identité (Avatar biseauté + Pseudo + Tag)
        const idY = topY + 48;
        const avaSize = 128;

        ctx.save();
        chamferRectPath(ctx, padX, idY, avaSize, avaSize, 22, 24);
        const avaGrad = ctx.createLinearGradient(padX, idY, padX + avaSize, idY + avaSize);
        avaGrad.addColorStop(0, accent);
        avaGrad.addColorStop(1, '#2b2f45');
        ctx.fillStyle = avaGrad;
        ctx.fill();
        ctx.restore();

        ctx.save();
        chamferRectPath(ctx, padX + 3.5, idY + 3.5, avaSize - 7, avaSize - 7, 19, 22);
        ctx.clip();
        ctx.fillStyle = '#0c0e16';
        ctx.fillRect(padX + 3.5, idY + 3.5, avaSize - 7, avaSize - 7);
        if (avatarImg) {
            drawImageCoverTop(ctx, avatarImg, padX + 3.5, idY + 3.5, avaSize - 7, avaSize - 7);
        } else {
            ctx.fillStyle = '#71717a';
            ctx.font = '900 44px Montserrat, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('P', padX + avaSize / 2, idY + avaSize / 2 + 2);
        }
        ctx.restore();

        const metaX = padX + avaSize + 28;
        const metaMaxW = rightX - metaX;
        const upperPseudo = String(pseudo || 'PROXY').toUpperCase();
        let pseudoSize = 54;
        ctx.font = `italic 900 ${pseudoSize}px Montserrat, sans-serif`;
        while (pseudoSize > 28 && ctx.measureText(upperPseudo).width > metaMaxW) {
            pseudoSize -= 2;
            ctx.font = `italic 900 ${pseudoSize}px Montserrat, sans-serif`;
        }

        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = hexToRgba(accent, 0.35);
        ctx.shadowBlur = 24;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(fitText(ctx, upperPseudo, metaMaxW), metaX, idY + (tag ? 18 : 34));
        ctx.restore();

        if (tag) {
            ctx.font = '600 21px Inter, sans-serif';
            ctx.fillStyle = '#d4d4d8';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(fitText(ctx, tag, metaMaxW), metaX, idY + 18 + pseudoSize + 10);
        }

        // 4. Bandeau UID + Code-barres déterministe
        const uidY = idY + avaSize + 26;
        const uidH = 82;
        roundRectPath(ctx, padX, uidY, rightX - padX, uidH, 16);
        ctx.fillStyle = 'rgba(5, 6, 10, 0.78)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = '800 13px Montserrat, sans-serif';
        ctx.fillStyle = '#8c8c9e';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(labels.uidLabel, padX + 24, uidY + 15);

        ctx.font = '900 30px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(formattedUid || uid, padX + 24, uidY + 37);

        drawUidBarcode(ctx, uid, rightX - 246, uidY + 21, 222, 40, accent);

        // 5. Vitrine des 6 Agents préférés + Spectre élémentaire
        if (hasFavs) {
            const favY = uidY + uidH + 22;
            const favH = 216;
            roundRectPath(ctx, padX, favY, rightX - padX, favH, 18);
            ctx.fillStyle = 'rgba(5, 6, 10, 0.68)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.font = '800 13px Montserrat, sans-serif';
            ctx.fillStyle = '#a1a1aa';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(labels.favTitle.toUpperCase(), padX + 20, favY + 24);

            // Spectre élémentaire dans l'en-tête
            const segW = 24;
            const segGap = 5;
            const specTotalW = favs.length * segW + (favs.length - 1) * segGap;
            const specX = rightX - 20 - specTotalW;
            favs.forEach((f, idx) => {
                roundRectPath(ctx, specX + idx * (segW + segGap), favY + 20, segW, 7, 3.5);
                ctx.fillStyle = f.color || accent;
                ctx.fill();
            });

            const slotGap = 16;
            const availW = rightX - padX - 40;
            const slotSize = Math.floor((availW - slotGap * 5) / 6);
            const gridY = favY + 42;

            favs.forEach((f, idx) => {
                const sx = padX + 20 + idx * (slotSize + slotGap);
                const img = favImgs[idx];
                const col = f.color || accent;

                ctx.save();
                roundRectPath(ctx, sx, gridY, slotSize, slotSize, 14);
                ctx.clip();
                ctx.fillStyle = '#0d0f18';
                ctx.fillRect(sx, gridY, slotSize, slotSize);
                if (img) {
                    drawImageCoverTop(ctx, img, sx, gridY, slotSize, slotSize);
                }
                ctx.restore();

                roundRectPath(ctx, sx + 1, gridY + 1, slotSize - 2, slotSize - 2, 13);
                ctx.strokeStyle = hexToRgba(col, 0.85);
                ctx.lineWidth = 2.4;
                ctx.stroke();

                ctx.font = '800 12.5px Montserrat, sans-serif';
                ctx.fillStyle = '#e4e4e7';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillText(fitText(ctx, String(f.display || f.name).toUpperCase(), slotSize), sx + slotSize / 2, gridY + slotSize + 8);
            });
        }

        // 6. Pied de carte signature ProxyQG
        const footY = iy + ih - 24;
        ctx.font = 'italic 900 14px Montserrat, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('PROXY', padX, footY);
        const pw = ctx.measureText('PROXY').width;
        ctx.fillStyle = accent;
        ctx.fillText('QG', padX + pw + 1, footY);
        ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#71717a';
        ctx.fillText(' • INTER-KNOT LICENSE', padX + pw + ctx.measureText('QG').width + 6, footY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#a1a1aa';
        ctx.fillText(`PROXYQG.GITHUB.IO  •  ZFAE.NET/UID/${uid}`, rightX, footY);

        ctx.restore();

        return new Promise((resolve, reject) => {
            try {
                canvas.toBlob((blob) => {
                    if (!blob) reject(new Error('BLOB_FAILED'));
                    else resolve({ blob, width: W, height: H });
                }, 'image/png');
            } catch (err) {
                reject(new Error('TAINTED_CANVAS'));
            }
        });
    }

    window.__renderProxyLicensePNG = renderProxyLicensePNG;
})();