// ==========================================================================
// PROXYQG — EXPORT CARTE COLLECTOR HD PNG (V2 • WIDESCREEN HUD ZZZ)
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

    function chamferAvatarPath(ctx, x, y, w, h, r, cut) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x + cut, y + h, r);
        ctx.lineTo(x + cut, y + h);
        ctx.lineTo(x, y + h - cut);
        ctx.arcTo(x, y, x + r, y, r);
        ctx.closePath();
    }

    function skewedRectPath(ctx, x, y, w, h, skew) {
        ctx.beginPath();
        ctx.moveTo(x + skew, y);
        ctx.lineTo(x + w + skew, y);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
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

    function getContrastInk(hex) {
        const c = String(hex || '#d7f70c').replace('#', '');
        const f = c.length === 3 ? c.split('').map(x => x + x).join('') : c.padEnd(6, '0').slice(0, 6);
        const n = parseInt(f, 16);
        const lin = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
        });
        return (0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]) > 0.34 ? '#050507' : '#ffffff';
    }

    function mixHex(hex1, hex2, weight) {
        const parse = (h) => {
            const c = String(h || '#ffffff').replace('#', '');
            const f = c.length === 3 ? c.split('').map(x => x + x).join('') : c.padEnd(6, '0').slice(0, 6);
            const n = parseInt(f, 16);
            return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        };
        const [r1, g1, b1] = parse(hex1);
        const [r2, g2, b2] = parse(hex2);
        const r = Math.round(r1 * weight + r2 * (1 - weight));
        const g = Math.round(g1 * weight + g2 * (1 - weight));
        const b = Math.round(b1 * weight + b2 * (1 - weight));
        return `rgb(${r}, ${g}, ${b})`;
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

    function drawImageCover(ctx, img, x, y, w, h, posY = 0) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!iw || !ih) return;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = x + (w - dw) / 2;
        const dy = y + (h - dh) * posY;
        ctx.drawImage(img, dx, dy, dw, dh);
    }

    function drawImageContain(ctx, img, x, y, w, h, extraScale = 1) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!iw || !ih) return;
        const scale = Math.min(w / iw, h / ih) * extraScale;
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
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

    function wrapLines(ctx, text, maxW, maxLines = 2) {
        const words = String(text || '').trim().split(/\s+/);
        const lines = [];
        let cur = '';
        for (let i = 0; i < words.length; i++) {
            const test = cur ? cur + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width <= maxW || !cur) {
                cur = test;
            } else {
                lines.push(cur);
                cur = words[i];
                if (lines.length === maxLines - 1) {
                    const rest = words.slice(i).join(' ');
                    lines.push(fitText(ctx, rest, maxW));
                    return lines;
                }
            }
        }
        if (cur) lines.push(fitText(ctx, cur, maxW));
        return lines.slice(0, maxLines);
    }

    // Exact vector PQ logo (white P + dynamic accent Q)
    function drawPQLogo(ctx, x, y, targetH, accent) {
        const s = targetH / 60;
        const poly = (pts) => {
            ctx.beginPath();
            pts.forEach(([px, py], i) => {
                if (i === 0) ctx.moveTo(x + px * s, y + py * s);
                else ctx.lineTo(x + px * s, y + py * s);
            });
            ctx.closePath();
            ctx.fill();
        };
        ctx.save();
        ctx.fillStyle = '#ffffff';
        poly([[7,0],[48,0],[55,9],[51,25],[41,33],[16,33],[10,55],[0,55],[12,13],[22,13],[17,29],[24,25],[38,25],[43,21],[45,14],[42,9],[13,9]]);
        ctx.fillStyle = accent;
        poly([[54,0],[73,0],[80,9],[71,43],[64,37],[70,13],[67,9],[60,9]]);
        poly([[28,38],[37,38],[36,43],[39,46],[51,46],[59,51],[60,50],[48,38],[60,38],[80,59],[69,59],[63,53],[60,55],[33,55],[26,46]]);
        ctx.restore();
        return 81 * s;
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
            featuredAgent,
            accent,
            favAgents,
            labels
        } = payload;

        const favs = Array.isArray(favAgents) ? favAgents.slice(0, 6) : [];
        const hasFavs = favs.length > 0;
        const W = 1280;
        const H = hasFavs ? 790 : 454;

        try {
            await Promise.allSettled([
                document.fonts.load('italic 900 56px Montserrat'),
                document.fonts.load('900 24px Montserrat'),
                document.fonts.load('800 16px Montserrat'),
                document.fonts.load('600 18px Inter'),
                document.fonts.ready
            ]);
        } catch (e) {}

        const feat = featuredAgent || (avatar ? { name: avatar, display: avatar, color: accent } : null);

        // Load all images concurrently
        const [
            avatarImg,
            splashImg,
            featFacImg,
            featRoleImg,
            featElemImg,
            ...favAssetImgs
        ] = await Promise.all([
            avatar ? loadImg(`assets/Agents/${encodeURIComponent(avatar)}.webp`) : Promise.resolve(null),
            avatar ? loadImg(`assets/splash/${encodeURIComponent(avatar)}.webp`) : Promise.resolve(null),
            feat?.factionIcon ? loadImg(feat.factionIcon) : Promise.resolve(null),
            feat?.roleIcon ? loadImg(feat.roleIcon) : Promise.resolve(null),
            feat?.elementIcon ? loadImg(feat.elementIcon) : Promise.resolve(null),
            ...favs.flatMap(f => [
                loadImg(`assets/Agents/${encodeURIComponent(f.name)}.webp`),
                f.roleIcon ? loadImg(f.roleIcon) : (f.elementIcon ? loadImg(f.elementIcon) : Promise.resolve(null)),
                f.factionIcon ? loadImg(f.factionIcon) : Promise.resolve(null)
            ])
        ]);

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 1. Fond extérieur sombre + grille matricielle discrète
        ctx.fillStyle = '#050609';
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 34) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (let gy = 0; gy < H; gy += 34) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }
        ctx.restore();

        const pad = 22;
        const cx = pad;
        const cy = pad;
        const cw = W - pad * 2;
        const ch = H - pad * 2;

        // ======================================================================
        // BLOC 1 : BANNIÈRE LICENCE WIDESCREEN (HAUT)
        // ======================================================================
        const heroH = 342;
        const hx = cx;
        const hy = cy;
        const hw = cw;

        // Cadre mat industriel
        roundRectPath(ctx, hx, hy, hw, heroH, 24);
        const hBorder = ctx.createLinearGradient(hx, hy, hx + hw, hy + heroH);
        hBorder.addColorStop(0, mixHex(accent, '#2b2f45', 0.78));
        hBorder.addColorStop(0.5, '#272a3e');
        hBorder.addColorStop(1, '#2b2f45');
        ctx.fillStyle = hBorder;
        ctx.fill();

        const ix = hx + 2;
        const iy = hy + 2;
        const iw = hw - 4;
        const ih = heroH - 4;

        ctx.save();
        roundRectPath(ctx, ix, iy, iw, ih, 22);
        ctx.clip();

        // Fond sombre carbone mat
        const hBg = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
        hBg.addColorStop(0, '#121420');
        hBg.addColorStop(0.56, '#0b0c12');
        hBg.addColorStop(1, '#08090e');
        ctx.fillStyle = hBg;
        ctx.fillRect(ix, iy, iw, ih);

        const hGlow = ctx.createRadialGradient(ix + iw * 0.06, iy + ih * 0.1, 10, ix + iw * 0.06, iy + ih * 0.1, iw * 0.42);
        hGlow.addColorStop(0, hexToRgba(accent, 0.09));
        hGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hGlow;
        ctx.fillRect(ix, iy, iw, ih);

        // Micro-trame diagonale HUD
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.018)';
        ctx.lineWidth = 1;
        for (let d = -ih; d < iw + ih; d += 18) {
            ctx.beginPath();
            ctx.moveTo(ix + d, iy);
            ctx.lineTo(ix + d - ih * 0.65, iy + ih);
            ctx.stroke();
        }
        ctx.restore();

        // --- SCÈNE SPLASH ART DROITE (44% LARGEUR, COUPE DIAGONALE NETTE) ---
        const splitTopX = ix + Math.round(iw * 0.565);
        const splitBotX = splitTopX - 42;
        const agCol = feat?.color || accent;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(splitTopX, iy);
        ctx.lineTo(ix + iw, iy);
        ctx.lineTo(ix + iw, iy + ih);
        ctx.lineTo(splitBotX, iy + ih);
        ctx.closePath();
        ctx.clip();

        const stBg = ctx.createLinearGradient(splitBotX, iy, ix + iw, iy + ih);
        stBg.addColorStop(0, '#0d1019');
        stBg.addColorStop(1, '#07080d');
        ctx.fillStyle = stBg;
        ctx.fillRect(splitBotX, iy, ix + iw - splitBotX, ih);

        // Quadrillage stage
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
        ctx.lineWidth = 1;
        for (let gx = splitBotX; gx < ix + iw; gx += 26) {
            ctx.beginPath(); ctx.moveTo(gx, iy); ctx.lineTo(gx, iy + ih); ctx.stroke();
        }
        for (let gy = iy; gy < iy + ih; gy += 26) {
            ctx.beginPath(); ctx.moveTo(splitBotX, gy); ctx.lineTo(ix + iw, gy); ctx.stroke();
        }

        // Atmosphère élémentaire mate derrière l'agent
        const atmo = ctx.createRadialGradient(
            splitTopX + (ix + iw - splitTopX) * 0.58, iy + ih * 0.48, 12,
            splitTopX + (ix + iw - splitTopX) * 0.58, iy + ih * 0.48, 280
        );
        atmo.addColorStop(0, hexToRgba(agCol, 0.18));
        atmo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = atmo;
        ctx.fillRect(splitBotX, iy, ix + iw - splitBotX, ih);

        // Filigrane géant creux (stroke) du nom de l'agent
        ctx.save();
        ctx.font = 'italic 900 84px Montserrat, sans-serif';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1.4;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'transparent';
        ctx.strokeText(String(feat?.display || pseudo || 'PROXYQG').toUpperCase(), ix + iw - 14, iy + ih * 0.39);
        ctx.restore();

        // Splash art HD calé en haut (4% — tête jamais coupée)
        if (splashImg) {
            ctx.save();
            ctx.globalAlpha = 0.94;
            drawImageCover(ctx, splashImg, splitBotX, iy, ix + iw - splitBotX, ih, 0.04);
            ctx.restore();
        }

        // Fondu gauche + fondu bas pour intégration propre
        const fadeL = ctx.createLinearGradient(splitBotX, 0, splitTopX + 165, 0);
        fadeL.addColorStop(0, '#0b0c12');
        fadeL.addColorStop(0.32, 'rgba(11, 12, 18, 0.42)');
        fadeL.addColorStop(1, 'rgba(11, 12, 18, 0)');
        ctx.fillStyle = fadeL;
        ctx.fillRect(splitBotX, iy, 230, ih);

        const fadeB = ctx.createLinearGradient(0, iy + ih * 0.62, 0, iy + ih);
        fadeB.addColorStop(0, 'rgba(6, 7, 12, 0)');
        fadeB.addColorStop(1, 'rgba(6, 7, 12, 0.92)');
        ctx.fillStyle = fadeB;
        ctx.fillRect(splitBotX, iy + ih * 0.62, ix + iw - splitBotX, ih * 0.38);

        // Micro-viseur haut-droit
        ctx.strokeStyle = hexToRgba(agCol, 0.68);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ix + iw - 38, iy + 18);
        ctx.lineTo(ix + iw - 18, iy + 18);
        ctx.lineTo(ix + iw - 18, iy + 38);
        ctx.stroke();
        ctx.save();
        ctx.translate(ix + iw - 24, iy + 24);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = agCol;
        ctx.fillRect(-2.5, -2.5, 5, 5);
        ctx.restore();

        // Micro-hachures ZZZ au pied de la coupe diagonale
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = accent;
        for (let k = 0; k < 6; k++) {
            skewedRectPath(ctx, splitBotX + 16 + k * 9, iy + ih - 24, 4.5, 8, 3.5);
            ctx.fill();
        }
        ctx.restore();

        ctx.restore(); // Fin clip splash stage

        // Liseré diagonal net le long de la coupe
        ctx.save();
        const slashGrad = ctx.createLinearGradient(splitTopX, iy, splitBotX, iy + ih);
        slashGrad.addColorStop(0, 'rgba(0,0,0,0)');
        slashGrad.addColorStop(0.24, accent);
        slashGrad.addColorStop(0.65, mixHex(agCol, '#ffffff', 0.7));
        slashGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = slashGrad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(splitTopX, iy);
        ctx.lineTo(splitBotX, iy + ih);
        ctx.stroke();
        ctx.restore();

        // --- PLAQUE OFFICIELLE ZZZ « AGENT VEDETTE » (BAS-DROIT DU SPLASH) ---
        if (feat) {
            const npY = iy + ih - 18 - 84;
            const emSize = 84;
            const plateH = 66;
            const plateY = npY + (emSize - plateH) / 2;

            ctx.font = '900 22px Montserrat, sans-serif';
            const nameW = ctx.measureText(feat.display || '').width;
            ctx.font = '800 12px Montserrat, sans-serif';
            const subRoleW = feat.role ? ctx.measureText(feat.role).width + (featRoleImg ? 22 : 0) : 0;
            const subElemW = feat.element ? ctx.measureText(feat.element).width + (featElemImg ? 22 : 0) : 0;
            const subTotalW = subRoleW + (feat.role && feat.element ? 18 : 0) + subElemW;
            const plateW = Math.min(285, Math.max(180, Math.max(nameW, subTotalW) + 38));

            const totalNpW = emSize + plateW;
            const npX = ix + iw - 18 - totalNpW;

            // Bandeau droit noir + bordure acier neutre
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.75)';
            ctx.shadowBlur = 18;
            const pBg = ctx.createLinearGradient(0, plateY, 0, plateY + plateH);
            pBg.addColorStop(0, 'rgba(11, 13, 20, 0.96)');
            pBg.addColorStop(1, 'rgba(5, 6, 10, 0.98)');
            ctx.fillStyle = pBg;
            ctx.fillRect(npX + emSize, plateY, plateW, plateH);
            ctx.restore();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
            ctx.lineWidth = 1.6;
            ctx.strokeRect(npX + emSize, plateY, plateW, plateH);

            // 2 triangles d'angle élémentaires à droite
            ctx.fillStyle = agCol;
            ctx.beginPath();
            ctx.moveTo(npX + emSize + plateW - 11, plateY + 4);
            ctx.lineTo(npX + emSize + plateW - 4, plateY + 4);
            ctx.lineTo(npX + emSize + plateW - 4, plateY + 11);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(npX + emSize + plateW - 4, plateY + plateH - 11);
            ctx.lineTo(npX + emSize + plateW - 4, plateY + plateH - 4);
            ctx.lineTo(npX + emSize + plateW - 11, plateY + plateH - 4);
            ctx.closePath();
            ctx.fill();

            // Texte Nom + Rôle & Élément avec icônes
            const tx = npX + emSize + 15;
            ctx.font = '900 22px Montserrat, sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(fitText(ctx, feat.display, plateW - 34), tx, plateY + 12);

            let sx = tx;
            const sy = plateY + 41;
            ctx.font = '800 12px Montserrat, sans-serif';
            ctx.textBaseline = 'middle';
            if (feat.role) {
                if (featRoleImg) {
                    drawImageContain(ctx, featRoleImg, sx, sy - 8, 16, 16);
                    sx += 21;
                }
                ctx.fillStyle = '#f4f4f5';
                ctx.fillText(feat.role, sx, sy + 0.5);
                sx += ctx.measureText(feat.role).width;
            }
            if (feat.role && feat.element) {
                sx += 9;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(sx + 2, sy - 6);
                ctx.lineTo(sx - 1, sy + 6);
                ctx.stroke();
                sx += 10;
            }
            if (feat.element) {
                if (featElemImg) {
                    drawImageContain(ctx, featElemImg, sx, sy - 8, 16, 16);
                    sx += 21;
                }
                ctx.fillStyle = mixHex(agCol, '#ffffff', 0.86);
                ctx.fillText(feat.element, sx, sy + 0.5);
            }

            // Carré gauche Titane/Obsidienne (84x84) + Grand Écusson Faction
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.72)';
            ctx.shadowBlur = 14;
            const emFrame = ctx.createLinearGradient(npX, npY, npX + emSize, npY + emSize);
            emFrame.addColorStop(0, 'rgba(255,255,255,0.44)');
            emFrame.addColorStop(0.55, 'rgba(161,165,185,0.22)');
            emFrame.addColorStop(1, 'rgba(255,255,255,0.14)');
            ctx.fillStyle = emFrame;
            ctx.fillRect(npX, npY, emSize, emSize);
            ctx.restore();

            const emInX = npX + 1.5;
            const emInY = npY + 1.5;
            const emInS = emSize - 3;
            const emBg = ctx.createLinearGradient(emInX, emInY, emInX + emInS, emInY + emInS);
            emBg.addColorStop(0, '#1d2131');
            emBg.addColorStop(0.6, '#10121c');
            emBg.addColorStop(1, '#090a10');
            ctx.fillStyle = emBg;
            ctx.fillRect(emInX, emInY, emInS, emInS);

            // Liseré inférieur élémentaire 3px
            ctx.fillStyle = agCol;
            ctx.fillRect(emInX, emInY + emInS - 3, emInS, 3);

            // Grand logo de faction (remplit bien le carré)
            if (featFacImg) {
                ctx.save();
                ctx.shadowColor = 'rgba(0,0,0,0.7)';
                ctx.shadowBlur = 8;
                drawImageContain(ctx, featFacImg, emInX + 2, emInY + 1, emInS - 4, emInS - 5, 1.08);
                ctx.restore();
            }

            // 2 micro-encoches noires sur les coins droits
            ctx.fillStyle = '#050609';
            ctx.beginPath();
            ctx.moveTo(emInX + emInS - 7, emInY);
            ctx.lineTo(emInX + emInS, emInY);
            ctx.lineTo(emInX + emInS, emInY + 7);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(emInX + emInS, emInY + emInS - 7);
            ctx.lineTo(emInX + emInS, emInY + emInS);
            ctx.lineTo(emInX + emInS - 7, emInY + emInS);
            ctx.closePath();
            ctx.fill();
        }

        // --- COLONNE GAUCHE DE LA BANNIÈRE (IDENTITÉ + UID) ---
        const lx = ix + 30;
        const lMaxX = splitBotX - 24;
        const lW = lMaxX - lx;

        // 1. En-tête : // LICENCE PROXY // NEW ERIDU + Badges biseautés EU & CERCLE
        const topY = iy + 32;
        ctx.save();
        ctx.fillStyle = accent;
        skewedRectPath(ctx, lx, topY - 6, 4.5, 13, 3);
        ctx.fill();
        ctx.fillStyle = hexToRgba(accent, 0.45);
        skewedRectPath(ctx, lx + 7.5, topY - 6, 2.5, 13, 3);
        ctx.fill();
        ctx.restore();

        const [kickerMain, kickerCity] = String(labels.kicker || 'LICENCE PROXY • NEW ERIDU').split('•').map(s => s.trim());
        ctx.font = 'italic 900 13px Montserrat, sans-serif';
        ctx.fillStyle = '#f4f4f5';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(kickerMain, lx + 18, topY + 0.5);
        let kEndX = lx + 18 + ctx.measureText(kickerMain).width;
        if (kickerCity) {
            ctx.font = '800 11px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillStyle = hexToRgba(accent, 0.72);
            ctx.fillText(' // ', kEndX + 2, topY + 0.5);
            kEndX += ctx.measureText(' // ').width + 2;
            ctx.fillStyle = '#7c8094';
            ctx.fillText(kickerCity, kEndX, topY + 0.5);
            kEndX += ctx.measureText(kickerCity).width;
        }

        // Badges biseautés à droite de l'en-tête gauche
        let badgeRight = lMaxX;
        const badgeH = 26;
        const badgeY = topY - badgeH / 2;
        const bSkew = 5.5;

        if (circleId) {
            const kTxt = labels.circlePrefix || 'CERCLE';
            const vTxt = `#${circleId}`;
            ctx.font = '900 10px Montserrat, sans-serif';
            const kw = ctx.measureText(kTxt).width + 16;
            ctx.font = '900 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
            const vw = ctx.measureText(vTxt).width + 18;
            const totalW = kw + vw;
            const bx = badgeRight - totalW - bSkew;

            ctx.save();
            skewedRectPath(ctx, bx, badgeY, kw, badgeH, bSkew);
            ctx.fillStyle = accent;
            ctx.fill();

            skewedRectPath(ctx, bx + kw, badgeY, vw, badgeH, bSkew);
            ctx.fillStyle = '#111420';
            ctx.fill();

            skewedRectPath(ctx, bx, badgeY, totalW, badgeH, bSkew);
            ctx.strokeStyle = hexToRgba(accent, 0.62);
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.font = '900 10px Montserrat, sans-serif';
            ctx.fillStyle = getContrastInk(accent);
            ctx.textAlign = 'center';
            ctx.fillText(kTxt, bx + kw / 2 + bSkew / 2, topY + 0.5);

            ctx.font = '900 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(vTxt, bx + kw + vw / 2 + bSkew / 2, topY + 0.5);
            ctx.restore();

            badgeRight = bx - 9;
        }

        if (region && region.code) {
            const rCol = region.color || '#d7f70c';
            ctx.font = '900 11px Montserrat, sans-serif';
            const rw = ctx.measureText(region.code).width + 20;
            const rx = badgeRight - rw - bSkew;

            ctx.save();
            skewedRectPath(ctx, rx, badgeY, rw, badgeH, bSkew);
            ctx.fillStyle = '#141724';
            ctx.fill();
            ctx.strokeStyle = hexToRgba(rCol, 0.45);
            ctx.lineWidth = 1.2;
            ctx.stroke();

            skewedRectPath(ctx, rx, badgeY, 3.5, badgeH, bSkew);
            ctx.fillStyle = rCol;
            ctx.fill();

            ctx.fillStyle = rCol;
            ctx.textAlign = 'center';
            ctx.fillText(region.code, rx + rw / 2 + bSkew / 2 + 1, topY + 0.5);
            ctx.restore();

            badgeRight = rx - 10;
        }

        // Filet horizontal entre kicker et badges
        if (badgeRight - kEndX > 28) {
            const rGrad = ctx.createLinearGradient(kEndX + 12, 0, badgeRight, 0);
            rGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
            rGrad.addColorStop(1, 'rgba(255,255,255,0.03)');
            ctx.strokeStyle = rGrad;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(kEndX + 12, topY);
            ctx.lineTo(badgeRight, topY);
            ctx.stroke();
        }

        // Ligne séparatrice basse + repère 3 crans accent
        const topLineY = topY + 24;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lx, topLineY);
        ctx.lineTo(lMaxX, topLineY);
        ctx.stroke();

        ctx.fillStyle = accent;
        ctx.fillRect(lx, topLineY - 1, 28, 2.5);
        ctx.fillRect(lx + 33, topLineY - 1, 7, 2.5);
        ctx.fillStyle = hexToRgba(accent, 0.5);
        ctx.fillRect(lx + 45, topLineY - 1, 7, 2.5);

        // 2. Identité : Avatar biseauté (114x114) + Pseudo massif + Bar accent + Bio rail
        const idY = topLineY + 24;
        const avaS = 114;

        ctx.save();
        chamferAvatarPath(ctx, lx, idY, avaS, avaS, 20, 20);
        const avaGrad = ctx.createLinearGradient(lx, idY, lx + avaS, idY + avaS);
        avaGrad.addColorStop(0, accent);
        avaGrad.addColorStop(1, '#2b2f45');
        ctx.fillStyle = avaGrad;
        ctx.fill();
        ctx.restore();

        ctx.save();
        chamferAvatarPath(ctx, lx + 3, idY + 3, avaS - 6, avaS - 6, 17, 18);
        ctx.clip();
        ctx.fillStyle = '#0c0e16';
        ctx.fillRect(lx + 3, idY + 3, avaS - 6, avaS - 6);
        if (avatarImg) {
            drawImageCover(ctx, avatarImg, lx + 3, idY + 3, avaS - 6, avaS - 6, 0);
        } else {
            ctx.fillStyle = '#71717a';
            ctx.font = '900 42px Montserrat, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('P', lx + avaS / 2, idY + avaS / 2 + 2);
        }
        ctx.restore();

        const metaX = lx + avaS + 22;
        const metaMaxW = lMaxX - metaX;
        const upperPseudo = String(pseudo || 'PROXY').toUpperCase();
        let pSize = 48;
        ctx.font = `italic 900 ${pSize}px Montserrat, sans-serif`;
        while (pSize > 26 && ctx.measureText(upperPseudo).width > metaMaxW) {
            pSize -= 2;
            ctx.font = `italic 900 ${pSize}px Montserrat, sans-serif`;
        }

        const pY = idY + (tag ? 12 : 28);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(fitText(ctx, upperPseudo, metaMaxW), metaX, pY);

        // Court liseré diagonal accent sous le pseudo
        const barY = pY + pSize + 8;
        ctx.fillStyle = accent;
        skewedRectPath(ctx, metaX, barY, 40, 3.5, 2.5);
        ctx.fill();

        if (tag) {
            const bioY = barY + 12;
            ctx.fillStyle = hexToRgba(accent, 0.62);
            ctx.fillRect(metaX, bioY + 1, 2.5, 20);
            ctx.font = '600 17px Inter, sans-serif';
            ctx.fillStyle = '#d4d7e3';
            ctx.fillText(fitText(ctx, tag, metaMaxW - 14), metaX + 12, bioY + 2);
        }

        // 3. Cartouche UID usinée (sans code-barres, style PC V8)
        const uidY = idY + avaS + 26;
        const uidH = 62;

        ctx.save();
        roundRectPath(ctx, lx, uidY, lW, uidH, 13);
        ctx.clip();

        const uBg = ctx.createLinearGradient(lx, uidY, lx, uidY + uidH);
        uBg.addColorStop(0, '#090b12');
        uBg.addColorStop(1, '#06070c');
        ctx.fillStyle = uBg;
        ctx.fillRect(lx, uidY, lW, uidH);

        const uTint = ctx.createLinearGradient(lx, 0, lx + lW * 0.4, 0);
        uTint.addColorStop(0, hexToRgba(accent, 0.1));
        uTint.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = uTint;
        ctx.fillRect(lx, uidY, lW * 0.4, uidH);

        // Rail gauche droit 3.5px
        ctx.fillStyle = accent;
        ctx.fillRect(lx, uidY, 3.5, uidH);
        ctx.restore();

        roundRectPath(ctx, lx, uidY, lW, uidH, 13);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Micro-plaque UID biseautée sombre
        const uTabX = lx + 18;
        const uTabY = uidY + 17;
        const uTabW = 46;
        const uTabH = 28;
        ctx.save();
        skewedRectPath(ctx, uTabX, uTabY, uTabW, uTabH, 5);
        ctx.fillStyle = '#151826';
        ctx.fill();
        ctx.strokeStyle = '#2b2f45';
        ctx.lineWidth = 1;
        ctx.stroke();
        skewedRectPath(ctx, uTabX, uTabY + uTabH - 2.5, uTabW, 2.5, 0.5);
        ctx.fillStyle = hexToRgba(accent, 0.8);
        ctx.fill();
        ctx.font = 'italic 900 11.5px Montserrat, sans-serif';
        ctx.fillStyle = '#d4d7e3';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('UID', uTabX + uTabW / 2 + 2.5, uidY + uidH / 2 + 0.5);
        ctx.restore();

        // Séparateur incliné
        ctx.strokeStyle = hexToRgba(accent, 0.45);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(uTabX + uTabW + 17, uidY + 18);
        ctx.lineTo(uTabX + uTabW + 11, uidY + uidH - 18);
        ctx.stroke();

        // Gros chiffres UID nets
        const uNumX = uTabX + uTabW + 30;
        const uidStr = formattedUid || uid;
        ctx.font = '900 28px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(uidStr, uNumX, uidY + uidH / 2 + 1);
        const uNumEnd = uNumX + ctx.measureText(uidStr).width;

        // Filet décoratif HUD + badge ZFAE.NET discret à droite
        const zTagW = 112;
        const zTagX = lx + lW - zTagW - 14;
        if (zTagX - uNumEnd > 32) {
            ctx.fillStyle = hexToRgba(accent, 0.5);
            skewedRectPath(ctx, uNumEnd + 16, uidY + uidH / 2 - 4, 4, 8, 2.5);
            ctx.fill();
            ctx.fillStyle = hexToRgba(accent, 0.25);
            skewedRectPath(ctx, uNumEnd + 24, uidY + uidH / 2 - 4, 2.5, 8, 2.5);
            ctx.fill();

            const rl = ctx.createLinearGradient(uNumEnd + 34, 0, zTagX - 10, 0);
            rl.addColorStop(0, 'rgba(255,255,255,0.16)');
            rl.addColorStop(1, 'rgba(255,255,255,0.03)');
            ctx.strokeStyle = rl;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(uNumEnd + 34, uidY + uidH / 2);
            ctx.lineTo(zTagX - 10, uidY + uidH / 2);
            ctx.stroke();
        }

        // Petit cartouche droit ZFAE.NET
        roundRectPath(ctx, zTagX, uidY + 15, zTagW, 32, 7);
        ctx.fillStyle = 'rgba(129, 140, 248, 0.12)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.36)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.font = '800 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#c7d2fe';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ZFAE.NET', zTagX + zTagW / 2, uidY + uidH / 2 + 0.5);

        // 4 repères d'angles HUD sur la bannière
        ctx.strokeStyle = hexToRgba(accent, 0.55);
        ctx.lineWidth = 1.8;
        const cm = 12;
        const cl = 14;
        [[ix + cm, iy + cm, 1, 1], [ix + cm, iy + ih - cm, 1, -1]].forEach(([px, py, sx, sy]) => {
            ctx.beginPath();
            ctx.moveTo(px, py + sy * cl);
            ctx.lineTo(px, py);
            ctx.lineTo(px + sx * cl, py);
            ctx.stroke();
        });

        ctx.restore(); // Fin clip bannière

        // ======================================================================
        // BLOC 2 : GRANDE VITRINE ESCOUADE TOP 6 (STYLE V7 COLLECTOR CARDS)
        // ======================================================================
        if (hasFavs) {
            const sqY = hy + heroH + 18;
            const sqH = 344;

            roundRectPath(ctx, cx, sqY, cw, sqH, 20);
            const sqBg = ctx.createLinearGradient(cx, sqY, cx, sqY + sqH);
            sqBg.addColorStop(0, '#0e1018');
            sqBg.addColorStop(1, '#090a0f');
            ctx.fillStyle = sqBg;
            ctx.fill();
            ctx.strokeStyle = '#232535';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            // En-tête Escouade Top 6 (sans 6/6) + spectre 6 traits
            const shY = sqY + 28;
            ctx.fillStyle = accent;
            ctx.fillRect(cx + 24, shY - 9, 4, 18);

            ctx.font = '900 16px Montserrat, sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            const sqTitle = String(labels.favTitle || 'ESCOUADE TOP 6').toUpperCase();
            ctx.fillText(sqTitle, cx + 38, shY + 0.5);

            const specX = cx + 54 + ctx.measureText(sqTitle).width;
            favs.forEach((f, idx) => {
                roundRectPath(ctx, specX + idx * 24, shY - 2.5, 19, 5, 2.5);
                ctx.fillStyle = f.color || accent;
                ctx.fill();
            });

            ctx.strokeStyle = '#1d2030';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx + 24, sqY + 50);
            ctx.lineTo(cx + cw - 24, sqY + 50);
            ctx.stroke();

            // 6 Cartes Collector (sans numéros 01-06)
            const gap = 14;
            const innerW = cw - 48;
            const cardW = Math.floor((innerW - gap * 5) / 6);
            const cardH = 260;
            const cardY = sqY + 64;
            const mediaH = 186;
            const footH = cardH - mediaH;

            favs.forEach((f, idx) => {
                const kx = cx + 24 + idx * (cardW + gap);
                const col = f.color || accent;
                const portraitImg = favAssetImgs[idx * 3];
                const roleImg = favAssetImgs[idx * 3 + 1];
                const facImg = favAssetImgs[idx * 3 + 2];

                ctx.save();
                roundRectPath(ctx, kx, cardY, cardW, cardH, 14);
                ctx.clip();

                // Portrait
                ctx.fillStyle = '#0d0f18';
                ctx.fillRect(kx, cardY, cardW, mediaH);
                if (portraitImg) {
                    drawImageCover(ctx, portraitImg, kx, cardY, cardW, mediaH, 0);
                }

                // Scrim bas du portrait
                const scrim = ctx.createLinearGradient(0, cardY + mediaH * 0.62, 0, cardY + mediaH);
                scrim.addColorStop(0, 'rgba(10, 12, 19, 0)');
                scrim.addColorStop(1, 'rgba(10, 12, 19, 0.94)');
                ctx.fillStyle = scrim;
                ctx.fillRect(kx, cardY + mediaH * 0.62, cardW, mediaH * 0.38);

                // Barre élémentaire 2 tons avec encoche gauche biseautée
                ctx.fillStyle = hexToRgba(col, 0.42);
                ctx.fillRect(kx, cardY + mediaH - 2, cardW, 2);
                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.moveTo(kx, cardY + mediaH - 4.5);
                ctx.lineTo(kx + cardW * 0.42 - 5, cardY + mediaH - 4.5);
                ctx.lineTo(kx + cardW * 0.42, cardY + mediaH);
                ctx.lineTo(kx, cardY + mediaH);
                ctx.closePath();
                ctx.fill();

                // Pied de carte 2 colonnes (Nom + Rôle | Médaillon Faction)
                const fy = cardY + mediaH;
                const fBg = ctx.createLinearGradient(kx, fy, kx + cardW, fy + footH);
                fBg.addColorStop(0, mixHex(col, '#10131e', 0.12));
                fBg.addColorStop(0.65, '#0a0c13');
                fBg.addColorStop(1, '#07080d');
                ctx.fillStyle = fBg;
                ctx.fillRect(kx, fy, cardW, footH);

                const crestSize = 40;
                const hasCrest = Boolean(facImg);
                const textMaxW = cardW - 22 - (hasCrest ? crestSize + 8 : 0);

                // Nom en italique (jusqu'à 2 lignes propres)
                ctx.font = 'italic 900 12.5px Montserrat, sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                const nameLines = wrapLines(ctx, String(f.display || f.name).toUpperCase(), textMaxW, 2);
                const nameTopY = nameLines.length > 1 ? fy + 10 : fy + 16;
                nameLines.forEach((line, li) => {
                    ctx.fillText(line, kx + 11, nameTopY + li * 14.5);
                });

                // Ligne rôle inline (icône rôle + texte teinté)
                const roleTxt = String(f.role || f.element || '').toUpperCase();
                if (roleTxt) {
                    const ry = nameLines.length > 1 ? fy + 48 : fy + 42;
                    let rx = kx + 11;
                    if (roleImg) {
                        drawImageContain(ctx, roleImg, rx, ry - 1, 13, 13);
                        rx += 17;
                    }
                    ctx.font = '800 9.5px Montserrat, sans-serif';
                    ctx.fillStyle = mixHex(col, '#e4e4e7', 0.68);
                    ctx.textBaseline = 'top';
                    ctx.fillText(fitText(ctx, roleTxt, textMaxW - (roleImg ? 17 : 0)), rx, ry + 1);
                }

                // Médaillon Faction à droite
                if (hasCrest) {
                    const crX = kx + cardW - crestSize - 9;
                    const crY = fy + Math.round((footH - crestSize) / 2);
                    roundRectPath(ctx, crX, crY, crestSize, crestSize, 8);
                    ctx.fillStyle = '#06070c';
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    drawImageContain(ctx, facImg, crX + 3, crY + 3, crestSize - 6, crestSize - 6, 1.04);
                }

                ctx.restore();

                // Bordure externe de carte
                roundRectPath(ctx, kx + 0.75, cardY + 0.75, cardW - 1.5, cardH - 1.5, 13.5);
                ctx.strokeStyle = mixHex(col, '#262a3f', 0.42);
                ctx.lineWidth = 1.5;
                ctx.stroke();
            });
        }

        // ======================================================================
        // PIED DE CARTE : VRAI LOGO PQ DYNAMIQUE + SIGNATURE PROXYQG
        // ======================================================================
        const footY = H - 35;
        const logoW = drawPQLogo(ctx, cx + 6, footY - 12, 22, accent);

        ctx.font = 'italic 900 15px Montserrat, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        const brandX = cx + 6 + logoW + 10;
        ctx.fillText('PROXY', brandX, footY);
        const pw = ctx.measureText('PROXY').width;
        ctx.fillStyle = accent;
        ctx.fillText('QG', brandX + pw + 1, footY);
        ctx.font = '800 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#71717a';
        ctx.fillText('  //  INTER-KNOT LICENSE', brandX + pw + ctx.measureText('QG').width + 4, footY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#9ca3af';
        ctx.fillText(`PROXYQG.GITHUB.IO   •   ZFAE.NET/UID/${uid}`, cx + cw - 6, footY);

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
