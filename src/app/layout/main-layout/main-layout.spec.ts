import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { MainLayout } from './main-layout';
import { Auth } from '../../core/auth/auth';

describe('MainLayout', () => {
  let component: MainLayout;
  let fixture: ComponentFixture<MainLayout>;

  const authMock = {
    isAuthenticated: vi.fn(),
    getUsername: vi.fn(),
    login: vi.fn(),
    logout: vi.fn()
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    authMock.isAuthenticated.mockReturnValue(true);
    authMock.getUsername.mockReturnValue('iam.admin');
    authMock.login.mockResolvedValue(undefined);
    authMock.logout.mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: authMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MainLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the layout', () => {
    expect(component).toBeTruthy();
  });

  it('should render the application brand', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.brand h2')?.textContent)
      .toContain('IAM Console');
  });

  it('should render five navigation links', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('mat-nav-list a').length)
      .toBe(5);
  });

  it('should render the header', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.header')?.textContent)
      .toContain('Identity & Access Management');
  });

  it('should render the router outlet', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('router-outlet'))
      .not.toBeNull();
  });

  it('should display the authenticated username', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.username')?.textContent)
      .toContain('iam.admin');
  });

  it('should display the logout button when authenticated', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.header')?.textContent)
      .toContain('Sair');
  });

  it('should display the login button when unauthenticated', () => {
    authMock.isAuthenticated.mockReturnValue(false);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.header')?.textContent)
      .toContain('Entrar');

    expect(compiled.querySelector('.username')).toBeNull();
  });

  it('should call logout when clicking the logout button', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const button = Array.from(compiled.querySelectorAll('button'))
      .find(button => button.textContent.includes('Sair'));

    expect(button).toBeDefined();

    button!.click();

    expect(authMock.logout).toHaveBeenCalledTimes(1);
  });
});
