import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Login } from './login';
import { Auth } from '../../core/auth/auth';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  const authMock = {
    login: vi.fn().mockResolvedValue(undefined)
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: Auth, useValue: authMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the application title', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent)
      .toContain('IAM Console');
  });

  it('should render the login button', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.login-button')?.textContent)
      .toContain('Entrar');
  });

  it('should call the authentication service when clicking login', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('.login-button') as HTMLButtonElement;

    button.click();

    expect(authMock.login).toHaveBeenCalledTimes(1);
  });
});
