import { Component, AfterViewInit, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as d3 from 'd3';
import { DataService, BudgetResponse } from '../services/data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'pb-d3-donut',
  standalone: true,
  templateUrl: './d3-donut.component.html',
  styleUrl: './d3-donut.component.scss'
})
export class D3DonutComponent implements AfterViewInit, OnDestroy {
  private sub?: Subscription;

  constructor(
    private dataService: DataService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) { return; }
    this.sub = this.dataService.getBudget().subscribe((res: BudgetResponse) => {
      const allowed = new Set(['rent', 'eat out', 'grocery', 'groceries']);
      const items = res.myBudget.filter((i) => allowed.has(String(i.title).toLowerCase()));
      const data = items.map((i) => ({ label: i.title, value: Number(i.budget) }));
      this.renderChart(data);
    });
  }

  ngOnDestroy(): void {
    if (this.sub) { this.sub.unsubscribe(); }
    if (isPlatformBrowser(this.platformId)) {
      d3.select('#d3-donut').selectAll('*').remove();
    }
  }

  private renderChart(data: Array<{label: string; value: number}>): void {
    const container = d3.select('#d3-donut');
    container.selectAll('*').remove();
    const width = 320;
    const height = 320;
    const radius = Math.min(width, height) / 2;

    const svg = container
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const color = d3.scaleOrdinal<string>()
      .domain(data.map(d => d.label))
      .range(['#ffcd56', '#ff6384', '#36a2eb', '#fd6b19']);

    const pie = d3.pie<{label: string; value: number}>()
      .sort(null)
      .value(d => d.value);

    const arc = d3.arc<d3.PieArcDatum<{label: string; value: number}>>()
      .innerRadius(radius * 0.5)
      .outerRadius(radius - 1);

    const arcs = pie(data);

    svg.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('fill', d => String(color(d.data.label)))
      .attr('d', arc as any)
      .append('title')
      .text(d => `${d.data.label}: ${d.data.value}`);
  }
}


