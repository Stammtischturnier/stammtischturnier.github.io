// index.html setzt data-theme schon vor dem Start; ohne gespeicherte Wahl gilt dunkel.
const root = document.documentElement;

class Theme {
  light = $state(root.dataset.theme === 'light');
  toggle() {
    this.light = !this.light;
    if (this.light) root.dataset.theme = 'light';
    else delete root.dataset.theme;
    try {
      localStorage.setItem('stammtisch-theme', this.light ? 'light' : 'dark');
    } catch {
      // Speicher gesperrt (z. B. privater Modus): Wahl gilt nur für diese Sitzung
    }
  }
}

export const theme = new Theme();
