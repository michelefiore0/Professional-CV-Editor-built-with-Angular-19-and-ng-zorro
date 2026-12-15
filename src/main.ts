import { provideNzIcons } from 'ng-zorro-antd/icon';
import {
  ArrowLeftOutline,
  ArrowRightOutline,
  BookOutline,
  CameraOutline,
  CheckCircleOutline,
  CheckOutline,
  CloseCircleOutline,
  CloseOutline,
  ContainerOutline,
  DeleteOutline,
  DownloadOutline,
  EditOutline,
  FileTextOutline,
  FilterFill,
  GlobalOutline,
  LeftOutline,
  PlusOutline,
  ProfileOutline,
  ProjectOutline,
  ReadOutline,
  RightOutline,
  SolutionOutline,
  StarOutline,
  UploadOutline,
  UserOutline
} from '@ant-design/icons-angular/icons';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { importProvidersFrom } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { NzNotificationModule } from 'ng-zorro-antd/notification';
import { registerLocaleData } from '@angular/common';
import it from '@angular/common/locales/it';

registerLocaleData(it);

bootstrapApplication(AppComponent, {
  providers: [
    provideNzIcons([
      ArrowLeftOutline,
      ArrowRightOutline,
      BookOutline,
      CameraOutline,
      CheckCircleOutline,
      CheckOutline,
      CloseCircleOutline,
      CloseOutline,
      ContainerOutline,
      DeleteOutline,
      DownloadOutline,
      EditOutline,
      FileTextOutline,
      FilterFill,
      GlobalOutline,
      LeftOutline,
      PlusOutline,
      ProfileOutline,
      ProjectOutline,
      ReadOutline,
      RightOutline,
      SolutionOutline,
      StarOutline,
      UploadOutline,
      UserOutline
    ]),
    importProvidersFrom(
      BrowserAnimationsModule,
      FormsModule,
      ReactiveFormsModule,
      HttpClientModule,
      NzMessageModule,
      NzNotificationModule
    )
  ]
}).catch(err => console.error(err));