/* Interactive logic for projects.html. Renders the template in projects.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0B1120;--surface:#141D2F;--ink:#E8EDF5;--on-ink:#0B1120;--muted:#A6B3C7;--muted2:#8D9BB1;--body:#CBD5E1;--chip:#1C2740;--chip2:#18223A;--line:#26324A;--line2:#34425C;--tint:#2B1B14;--acc:#FF8A5C' : '--bg:#EEF2F6;--surface:#fff;--ink:#0F172A;--on-ink:#fff;--muted:#475569;--muted2:#5B6676;--body:#334155;--chip:#F1F5F9;--chip2:#F8FAFC;--line:#E2E8F0;--line2:#CBD5E1;--tint:#FFF1EB;--acc:#B93D12', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#C2410C' : '#334155'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#0F172A;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { sel: 11 }; }
  renderVals() {
    const F = 'https://blog.finxter.com/';
    const D = [
      ['Segregating images by their dimensions', 'Automation', F + 'the-power-of-automation-using-python-segregating-images-based-on-dimensions/'],
      ['Your own virtual assistant, like Alexa', 'Apps & tools', 'https://youtu.be/uKe_URUhx1w'],
      ['Automated backups to Google Drive', 'Automation', F + 'automate-backup-to-google-drive-with-python/'],
      ['Email alerts when a website changes', 'Web & scraping', F + 'receive-automated-email-notification-on-website-update/'],
      ['Blocking websites on Windows', 'Automation', F + 'block-websites-using-python-in-windows/'],
      ['Automating WhatsApp messages', 'Automation', F + 'the-art-of-automating-whatsapp-messages-using-python/'],
      ['Image-to-PDF converter and PDF merger', 'Apps & tools', F + 'image-to-pdf-converter-and-pdf-merger-python/'],
      ['A YouTube video downloader', 'Apps & tools', F + 'create-your-own-youtube-video-downloader/'],
      ['Desktop notifications for my daily routine', 'Automation', F + 'how-i-used-python-to-automate-my-daily-routine-with-desktop-notifications/'],
      ['Generating client invoices', 'Automation', F + 'how-i-generate-invoices-for-my-clients-using-python/'],
      ['Automating my cover letters', 'Automation', F + 'how-i-use-python-to-automate-my-cover-letters/'],
      ['An Amazon price tracker', 'Web & scraping', F + 'how-i-built-an-amazon-price-tracker/'],
      ['A language translator', 'Apps & tools', F + 'how-i-made-a-language-translator-using-python/']
    ];
    const SH = ['Image sorter','Voice assistant','Drive backup','Site-change alerts','Website blocker','WhatsApp bot','Image \u2192 PDF','YouTube downloader','Daily reminders','Invoice generator','Cover letters','Price tracker','Translator'];
    const C = { 'Automation': ['#FFF1EB', '#B93D12', '#C2410C'], 'Web & scraping': ['#E8F1FB', '#1D4E89', '#2563EB'], 'Apps & tools': ['#EEF6EC', '#2F6B2F', '#2F7D32'] };
    const sel = this.state.sel;
    const cur = D[sel]; const cc = C[cur[1]]; const isVid = cur[2].indexOf('youtu') >= 0;
    return { ...this.themeVals(),
      branches: ['Automation', 'Web & scraping', 'Apps & tools'].map((cat) => { const col = C[cat]; const items = D.map((d, i) => ({ d, i })).filter((x) => x.d[1] === cat); return {
        name: cat, count: items.length,
        hub: 'width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 20px Fraunces,serif;color:#fff;background:' + col[2],
        leaves: items.map((x, k) => ({ short: SH[x.i], pick: () => this.setState({ sel: x.i }),
          style: 'text-align:left;width:100%;border-radius:10px;padding:9px 12px;cursor:pointer;font:500 14px Inter,sans-serif;animation-delay:' + (0.3 + k * 0.06) + 's;' + (x.i === sel ? 'background:' + col[2] + ';color:#fff;border:1.5px solid ' + col[2] : 'background:' + col[0] + ';color:' + col[1] + ';border:1.5px solid transparent') })) }; }),
      pvCat: cur[1].toUpperCase(), pvNum: String(sel + 1).padStart(2, '0'), pvTitle: cur[0], pvUrl: cur[2],
      pvFormat: isVid ? 'Video' : 'Tutorial', pvPlat: isVid ? 'YouTube' : 'Finxter', pvCta: isVid ? 'Watch the video' : 'Read the tutorial',
      pvBand: 'display:flex;justify-content:space-between;align-items:flex-end;padding:22px 24px;min-height:120px;box-sizing:border-box;color:#fff;background:' + cc[2] + ';background-image:radial-gradient(rgba(255,255,255,.15) 1.2px,transparent 1.2px);background-size:18px 18px',
      nextP: () => this.setState({ sel: (sel + 1) % D.length })
    };
  }
}
