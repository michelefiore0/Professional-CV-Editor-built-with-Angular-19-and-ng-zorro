import { bootstrapApplication } from '@angular/platform-browser';
import { StudioComponent } from './app/studio/studio.component';

if (new URLSearchParams(location.search).has('classic')) {
  import('./classic');
} else {
  bootstrapApplication(StudioComponent).catch(console.error);
}
