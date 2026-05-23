import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-policy-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './policy-management.component.html',
  styleUrl: './policy-management.component.scss'
})
export class PolicyManagementComponent implements OnInit {
  policies: any[] = [];
  isLoading = false;

  ngOnInit(): void {
    // Policies are now managed via travel_policies table seeded by Flyway.
    // A dedicated policy API can be wired here in a future sprint.
    this.isLoading = false;
  }
}
