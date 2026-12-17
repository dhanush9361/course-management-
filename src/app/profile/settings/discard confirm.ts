import {
  ApplicationRef, Component, ElementRef, EnvironmentInjector, Injectable,
  afterNextRender, createComponent, inject, output, viewChild,
} from '@angular/core';
 
@Component({
  selector: 'app-discard-confirm',
  standalone: true,
  template: `
    <dialog #dialog role="alertdialog" aria-labelledby="discard-title" aria-describedby="discard-message"
            (cancel)="$event.preventDefault(); close(false)"
            class="m-auto w-[calc(100%-32px)] max-w-[430px] rounded-2xl border-0 bg-white p-7 text-left font-dmsans shadow-2xl backdrop:bg-black/20 backdrop:backdrop-blur-[8px]">
      <h2 id="discard-title" class="text-[20px] font-semibold text-black">Discard changes?</h2>
      <p id="discard-message" class="mt-3 text-[14px] leading-5 text-[#6f6f6f]">
        You have unsaved changes. Do you want to leave without saving?
      </p>
      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" autofocus (click)="close(false)"
                class="h-9 rounded-lg bg-[#f5f5f5] px-4 text-[14px] text-[#333] transition-colors hover:bg-[#ebebeb]">
          Keep editing
        </button>
        <button type="button" (click)="close(true)"
                class="h-9 rounded-lg bg-[#ff4747] px-4 text-[14px] text-white transition-colors hover:bg-[#e63b3b]">
          Discard changes
        </button>
      </div>
    </dialog>
  `,
})
export class DiscardConfirmComponent {
  readonly answer = output<boolean>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
 
  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
 
  close(leave: boolean): void {
    this.dialog().nativeElement.close();
    this.answer.emit(leave);
  }
}
 
@Injectable({ providedIn: 'root' })
export class DiscardConfirmService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private pending: Promise<boolean> | null = null;
 
  /** true = leave (discard), false = keep editing */
  ask(): Promise<boolean> {
    return (this.pending ??= new Promise<boolean>((resolve) => {
      const ref = createComponent(DiscardConfirmComponent, { environmentInjector: this.injector });
      this.appRef.attachView(ref.hostView);
      document.body.appendChild(ref.location.nativeElement);
 
      ref.instance.answer.subscribe((leave) => {
        this.pending = null;
        ref.destroy();
        resolve(leave);
      });
    }));
  }
}