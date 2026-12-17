import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { Role } from '../../../services/role.service';
 
@Component({
  selector: 'app-create-role-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './create-role-modal.html',
  styleUrl: './create-role-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateRoleModal {
  readonly form = input.required<FormGroup>();
  readonly submitting = input(false);
  readonly editing = input(false);
  readonly error = input<string | null>(null);
  /** Roles already in the Role List (a newly created role is added there, so it shows up here too). */
  readonly existingRoles = input<Role[]>([]);
 
  readonly cancelled = output<void>();
  readonly continued = output<void>();

  /** Discard-confirmation popup shown when the Cancel button is clicked. */
  protected readonly confirmOpen = signal(false);
 
  // Suggestions only (datalist) = the role names of the Role List.
  readonly acceptedRoleNames = computed(() =>
    Array.from(new Set(this.existingRoles().map((role) => role.name))),
  );

  protected requestCancel(): void {
    this.confirmOpen.set(true);
  }

  protected keepEditing(): void {
    this.confirmOpen.set(false);
  }

  protected confirmDiscard(): void {
    this.confirmOpen.set(false);
    this.cancelled.emit();
  }
}