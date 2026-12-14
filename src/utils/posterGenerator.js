import { ROAST_BADGES } from '../data/missions';

function renderStoryPosterCanvas({ squadName, mission, players, votes, badges = ROAST_BADGES }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Background — Studio Dark Editorial
  ctx.fillStyle = '#0D0D0F';
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle top accent bar
  ctx.fillStyle = '#FF3B30';
  ctx.fillRect(0, 0, 1080, 18);

  // Header brand tag
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillText('BUCKETLISTT · SQUAD MISSION VERDICT', 80, 120);

  // Giant Mission Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 76px Inter, system-ui, sans-serif';
  const words = mission.title.split(' ');
  let y = 230;
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > 920 && i > 0) {
      ctx.fillText(line.trim(), 80, y);
      line = words[i] + ' ';
      y += 88;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), 80, y);

  // Squad Name Pill
  y += 60;
  ctx.fillStyle = '#1E1E22';
  roundRect(ctx, 80, y, 520, 64, 32);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillText(`SQUAD: ${squadName.toUpperCase()}`, 112, y + 42);

  // Divider
  y += 120;
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, y);
  ctx.lineTo(1000, y);
  ctx.stroke();

  // Squad Verdict Cards
  y += 65;
  ctx.fillStyle = '#FF3B30';
  ctx.font = '700 26px Inter, system-ui, sans-serif';
  ctx.fillText('THE OFFICIAL SQUAD VERDICT', 80, y);
  y += 45;

  const list = players.slice(0, 6);
  list.forEach((player) => {
    const badgeId = votes[player.id];
    const badge = badgeId ? badges.find((b) => b.id === badgeId) || null : null;

    // Card background
    ctx.fillStyle = '#17171B';
    roundRect(ctx, 80, y, 920, 155, 24);
    ctx.fill();

    // Player Name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 40px Inter, system-ui, sans-serif';
    ctx.fillText(player.name.toUpperCase(), 120, y + 66);

    // Status subtext
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '500 24px Inter, system-ui, sans-serif';
    ctx.fillText(
      !badge
        ? 'Awaiting final squad votes'
        : badge.id === 'sher'
          ? 'Survived without flaking · Immune'
          : 'Redeemable ONLY on next Bucketlistt trip',
      120,
      y + 114
    );

    // Badge Pill on Right
    ctx.fillStyle = badge ? badge.color : '#2C2C32';
    roundRect(ctx, 640, y + 42, 325, 70, 35);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 23px Inter, system-ui, sans-serif';
    ctx.fillText(badge ? `${badge.emoji} ${badge.label}` : 'AWAITING VOTE', 662, y + 86);

    y += 182;
  });

  // Footer CTA
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 80, 1680, 920, 140, 28);
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.font = '800 36px Inter, system-ui, sans-serif';
  ctx.fillText('DON’T LET YOUR TRIP DIE IN THE GROUP CHAT.', 125, 1742);
  ctx.fillStyle = '#FF3B30';
  ctx.font = '700 28px Inter, system-ui, sans-serif';
  ctx.fillText('TAG @BUCKETLISTT · BUCKETLISTT.COM · #TheNextBet', 125, 1790);

  return canvas;
}

export function generateStoryPosterBlob(params) {
  const canvas = renderStoryPosterCanvas(params);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

/**
 * Generates a crisp 1080x1920 (9:16 Instagram Story) PNG Roast/Mission Card
 * and triggers an instant download on mobile or desktop.
 */
export function downloadStoryPoster(params) {
  const canvas = renderStoryPosterCanvas(params);
  const link = document.createElement('a');
  link.download = `SquadBet-${params.mission.shortLabel.replace(/\s+/g, '-')}-Roast.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
