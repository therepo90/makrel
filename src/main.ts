import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add,
  barChart,
  chevronForward,
  close,
  cloudOfflineOutline,
  newspaper,
  pencil,
  remove,
  school,
  trophy,
} from 'ionicons/icons';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { deviceIdInterceptor } from './app/core/api.service';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptors([deviceIdInterceptor])),
  ],
});

addIcons({ add, barChart, chevronForward, close, cloudOfflineOutline, newspaper, pencil, remove, school, trophy });
