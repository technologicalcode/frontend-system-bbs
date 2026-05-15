import { APP_INITIALIZER, ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TUI_DEFAULT_LANGUAGE } from '@taiga-ui/i18n/tokens';
import { TUI_SPANISH_LANGUAGE } from '@taiga-ui/i18n/languages/spanish';
import { provideTaiga } from '@taiga-ui/core/utils/miscellaneous';
import { provideEventPlugins } from '@taiga-ui/event-plugins';
import { firstValueFrom } from 'rxjs';

import { SessionService } from './core/auth/session.service';
import { authInterceptor } from './core/http/auth.interceptor';
import { routes } from './app.routes';

function initSessionFactory(session: SessionService): () => Promise<void> {
  return () => firstValueFrom(session.loadSessionOnStartup());
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: initSessionFactory,
      deps: [SessionService],
    },
    provideRouter(routes),
    provideEventPlugins(),
    { provide: TUI_DEFAULT_LANGUAGE, useValue: TUI_SPANISH_LANGUAGE },
    provideTaiga(),
  ],
};
