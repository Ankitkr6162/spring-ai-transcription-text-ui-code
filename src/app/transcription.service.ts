import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TranscriptionJob {
  id?: number;
  jobId?: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  rawTranscription?: string;
  refinedTranscription?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TranscriptionService {

  private apiUrl = 'http://localhost:8080/api/v1/transcribe';

  constructor(private http: HttpClient) {}

  uploadAudio(file: File): Observable<TranscriptionJob> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<TranscriptionJob>(this.apiUrl, formData);
  }

  getJobStatus(jobId: number): Observable<TranscriptionJob> {
    return this.http.get<TranscriptionJob>(`${this.apiUrl}/${jobId}`);
  }
}
