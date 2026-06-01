import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SidebarService } from '../../core/services/sidebar.service';
import { Subscription } from 'rxjs';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit, OnDestroy {
  navItems: NavItem[] = [];
  isMobileOpen = false;
  private sub!: Subscription;

  constructor(
    private authService: AuthService,
    private sidebarService: SidebarService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(() => {
      this.buildNavigation();
    });

    this.sub = this.sidebarService.isOpen$.subscribe(val => {
      this.isMobileOpen = val;
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  closeOnMobile(): void {
    this.sidebarService.close();
  }

  private buildNavigation(): void {
    const role = this.authService.getUserRole();

    const allItems: NavItem[] = [
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
        roles: ['employee', 'manager', 'finance', 'admin']
      },
      {
        label: 'New Request',
        path: '/request/new',
        icon: 'M12 4v16m8-8H4',
        roles: ['employee', 'manager']
      },
      {
        label: 'My Requests',
        path: '/my-requests',
        icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
        roles: ['employee', 'manager']
      },
      {
        label: 'Approval Queue',
        path: '/approvals',
        icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
        roles: ['manager', 'finance']
      },
      {
        label: 'Expense Portal',
        path: '/expenses',
        icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
        roles: ['employee', 'manager', 'finance']
      },
      {
        label: 'Reports',
        path: '/reports',
        icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
        roles: ['finance', 'admin']
      },
      {
        label: 'Employees',
        path: '/admin/employees',
        icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',
        roles: ['admin']
      },
      {
        label: 'Profile',
        path: '/profile',
        icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
        roles: ['employee', 'manager', 'finance', 'admin']
      }
    ];

    this.navItems = allItems.filter(item =>
      role ? item.roles.includes(role) : false
    );
  }
}
