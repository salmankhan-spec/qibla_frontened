import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class I18nService {
  supported = ['en', 'hi', 'ur'] as const;
  private key = 'qiblaf_lang';

  constructor(private translate: TranslateService) {
    translate.addLangs([...this.supported]);
    const saved = localStorage.getItem(this.key) || 'en';
    this.setLanguage(saved);
  }

  setLanguage(lang: string) {
    const normalized = this.supported.includes(lang as any) ? lang : 'en';
    localStorage.setItem(this.key, normalized);
    this.translate.use(normalized);
    document.documentElement.lang = normalized;
    document.documentElement.dir = normalized === 'ur' ? 'rtl' : 'ltr';
  }
}

