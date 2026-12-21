import { TestBed } from '@angular/core/testing';
import { WorkshopHeroComponent } from '../../../../../src/app/features/workshop-journey/components/workshop-hero.component';

describe('Workshop catalog masthead', () => {
  it('shows server totals and switches to the completed library without decorative controls', () => {
    const fixture = TestBed.createComponent(WorkshopHeroComponent);
    fixture.componentRef.setInput('count', 3);
    fixture.componentRef.setInput('active', 1);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('h1')?.textContent).toBe('Workshops');
    expect(host.querySelector('strong')?.textContent).toBe('03');
    expect(host.textContent).toContain('1 workshop in progress');
    const art = host.querySelector('ngx-workshop-art')!;
    expect(art.getAttribute('aria-hidden')).toBe('true');
    expect(art.querySelectorAll('.academy').length).toBe(8);
    expect(art.querySelectorAll('.rewind').length).toBe(12);
    fixture.componentRef.setInput('completed', true);
    fixture.detectChanges();
    expect(host.querySelector('h1')?.textContent).toBe('Completed workshops');
  });
});
