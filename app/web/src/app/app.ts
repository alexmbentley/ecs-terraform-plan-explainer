import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly planText = signal('');
  protected readonly error = signal('');
  protected readonly message = signal('');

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

    this.message.set(`Plan read: ${plan.resource_changes?.length ?? 0} reources found`);
  }
}
