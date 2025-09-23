import { Component, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ArticleComponent } from '../article/article.component';
import { BreadcrumbsComponent } from '../breadcrumbs/breadcrumbs.component';
import { D3DonutComponent } from '../d3-donut/d3-donut.component';
import { HttpClient } from '@angular/common/http';
import Chart from 'chart.js/auto';
import { DataService, BudgetResponse } from '../services/data.service';

@Component({
  selector: 'pb-homepage',
  standalone: true,
  imports: [ArticleComponent, BreadcrumbsComponent, D3DonutComponent],
  templateUrl: './homepage.component.html',
  styleUrl: './homepage.component.scss'
})
export class HomepageComponent implements AfterViewInit {
  public dataSource : any ={
    datasets: [
        {
            data: [],
            backgroundColor: [
                '#ffcd56',
                '#ff6384',
                '#36a2eb',
                '#fd6b19',
            ],
        }
    ],
    labels: []
  };
  private chart: Chart | null = null;
  
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object, private dataService: DataService) {
    if (isPlatformBrowser(this.platformId)) {
      const el = document.getElementById('myChart');
      console.log('Is myChart there? ', el !== null);
    }
  }
  ngAfterViewInit(): void {
    this.dataService.getBudget()
    .subscribe((res: BudgetResponse)=>{
      const allowed = new Set(['rent', 'eat out', 'grocery', 'groceries']);
      const filtered = res.myBudget.filter((item: any) => allowed.has(String(item.title).toLowerCase()));
      this.dataSource.datasets[0].data = [];
      this.dataSource.labels = [];
      for (let i = 0; i < filtered.length; i++) {
        this.dataSource.datasets[0].data.push(Number(filtered[i].budget));
        this.dataSource.labels.push(filtered[i].title);
      }
      this.createChart();
  });
}
  createChart() {
    if (!isPlatformBrowser(this.platformId)) { return; }
    const canvas = document.getElementById('myChart') as HTMLCanvasElement | null;
    if (!canvas) { return; }
    const ctx = canvas.getContext('2d');
    if (!ctx) { return; }
    if (this.chart) {
      this.chart.destroy();
    }
    this.chart = new Chart(ctx, {
        type: 'pie',
        data: this.dataSource,
    });
  }
}
