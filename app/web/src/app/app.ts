import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly planText = signal('');
  protected readonly error = signal('');
  protected readonly message = signal('');
  private http = inject(HttpClient);

  protected onInput(event: Event): void {
    this.planText.set((event.target as HTMLTextAreaElement).value)
    this.error.set('');
    this.message.set('');
  }

  protected explain(): void {
    this.error.set('');
    this.message.set('');
   
    let plan;
    try {
      plan = JSON.parse(this.planText());
    } catch {
      this.error.set("That isn't valid JSON. Paste the full output of terraform show -json");
      return;
    }

    if (!plan?.format_version) {
      this.error.set("That's JSON, but it doesn't look like a terraform plan");
      return;
    }

    this.http.post<{ counts: Record<string, number> }>('/api/summary', plan).subscribe( {
      next: (res) => this.message.set(`${res.counts['create']} to create, ${res.counts['update']} to update,  ${res.counts['delete']} to delete,  ${res.counts['replace']} to replace.`),
      error: (err) => {this.error.set(err.error?.error ?? "Something went wrong.")}
    })
  }
}
