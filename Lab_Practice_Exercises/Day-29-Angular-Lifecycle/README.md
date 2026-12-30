# Day 29 — Angular Lifecycle Methods

## Exercise 29. Angular Lifecycle Methods

In simple words: I learn when Angular components are created, updated and removed. I use lifecycle methods to load student records, respond to changes in input values and clean up resources when a component is no longer needed.

Lifecycle hook execution (simplified order): ngOnChanges when input-bound values change; ngOnInit once after initial inputs; ngDoCheck during change detection; ngAfterContentInit once after projected content initialization; ngAfterContentChecked after projected content checks; ngAfterViewInit once after view initialization; ngAfterViewChecked after view checks; ngOnDestroy immediately before destruction.
```ts
export class StudentComponent implements OnInit, OnChanges, OnDestroy {
  @Input() studentId = 0;

  ngOnChanges() { console.log('Input changed:', this.studentId); }
  ngOnInit() { console.log('Load student records here'); }
  ngOnDestroy() { console.log('Unsubscribe and clean up here'); }
}
```
Implement ngDoCheck, ngAfterContentInit, ngAfterContentChecked, ngAfterViewInit and ngAfterViewChecked when their specific change-detection/content/view timing is needed. Avoid expensive work in hooks that run frequently. Unsubscribe from manual subscriptions and clear resources in ngOnDestroy.
