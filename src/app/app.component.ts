import { Component, OnDestroy } from '@angular/core';
import {TranscriptionJob, TranscriptionService} from './transcription.service';
import {interval, Subscription} from 'rxjs';
import {switchMap, takeWhile} from 'rxjs/internal/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnDestroy {
  title = 'spring-ai-transcription';
  isPlayingSpeech = false;

  selectedFile: File | null = null;
  currentJob: TranscriptionJob | null = null;
  isDragging = false;

  private pollingSubscription?: Subscription;

  constructor(private transcriptionService: TranscriptionService) {}

  // tslint:disable-next-line:typedef
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  // tslint:disable-next-line:typedef
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  // tslint:disable-next-line:typedef
  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  // tslint:disable-next-line:typedef
  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  // tslint:disable-next-line:typedef
  uploadFile() {
    if (!this.selectedFile) { return; }

    this.currentJob = { status: 'PENDING' };

    this.transcriptionService.uploadAudio(this.selectedFile).subscribe(
      (response) => {
        this.currentJob = response;
        if (response.jobId) {
          this.startPolling(response.jobId);
        }
      },
      (err) => {
        console.error('Upload failed', err);
        this.currentJob = { status: 'FAILED' };
      }
    );
  }
  // tslint:disable-next-line:typedef
  private startPolling(jobId: number) {
    this.pollingSubscription = interval(3000)
      .pipe(
        switchMap(() => this.transcriptionService.getJobStatus(jobId)),
        takeWhile(job => job.status === 'PENDING' || job.status === 'PROCESSING', true)
      )
      .subscribe((job) => {
        this.currentJob = job;
      });
  }

  // tslint:disable-next-line:typedef
  // ngOnDestroy() {
  //   if (this.pollingSubscription) {
  //     this.pollingSubscription.unsubscribe();
  //   }
  // }

  private currentUtterance: SpeechSynthesisUtterance | null = null;

// Add this method to toggle playback
  // tslint:disable-next-line:typedef
  toggleSpeech(text: string) {
    if (!text) return;

    // If already speaking, clicking again will stop it
    if (this.isPlayingSpeech) {
      this.stopSpeech();
      return;
    }

    // Configure the text-to-speech instance
    this.currentUtterance = new SpeechSynthesisUtterance(text);

    // Optional: Adjust speech configurations if desired
    this.currentUtterance.rate = 1.0;  // Speed (0.1 to 10)
    this.currentUtterance.pitch = 1.0; // Pitch (0 to 2)

    // Event listeners to handle UI state synchronization
    this.currentUtterance.onend = () => {
      this.isPlayingSpeech = false;
    };

    this.currentUtterance.onerror = () => {
      this.isPlayingSpeech = false;
    };

    // Start synthesis execution
    this.isPlayingSpeech = true;
    window.speechSynthesis.speak(this.currentUtterance);
  }

  // tslint:disable-next-line:typedef
  stopSpeech() {
    window.speechSynthesis.cancel();
    this.isPlayingSpeech = false;
  }

// Update your existing ngOnDestroy to clean up audio threads safely
  // tslint:disable-next-line:typedef
  ngOnDestroy() {
    window.speechSynthesis.cancel(); // Clears any reading audio immediately
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
    }
  }
}
