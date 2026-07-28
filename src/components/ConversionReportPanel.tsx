import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ConversionReportData, ConversionReportPoint } from '../types';
import { api } from '../services/api';
import {
  BarChart2,
  TrendingUp,
  MessageSquare,
  ShoppingBag,
  ExternalLink,
  Zap,
  DollarSign,
  PieChart as PieChartIcon,
  MousePointerClick,
  Send,
  Loader2,
  CheckCircle2,
  Filter
} from 'lucide-react';

export const ConversionReportPanel: React.FC = () => {
  const [reportData, setReportData] = useState<ConversionReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activePlatformFilter, setActivePlatformFilter] = useState<string>('all');

  const lineChartSvgRef = useRef<SVGSVGElement | null>(null);
  const donutChartSvgRef = useRef<SVGSVGElement | null>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    content: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    setIsLoading(true);
    try {
      const data = await api.getConversionReports();
      setReportData(data);
    } catch (err) {
      console.error('Erro ao carregar relatórios de conversão:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Render D3 Line/Area Chart for Chatbot Interactions vs Sales Correlation
  useEffect(() => {
    if (!reportData || !lineChartSvgRef.current) return;

    const svg = d3.select(lineChartSvgRef.current);
    svg.selectAll('*').remove(); // clear previous render

    const width = 680;
    const height = 280;
    const margin = { top: 30, right: 30, bottom: 40, left: 50 };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const data = reportData.timeSeries;

    // X Scale (Dates)
    const xScale = d3.scalePoint()
      .domain(data.map(d => d.date))
      .range([0, innerWidth])
      .padding(0.2);

    // Y Scale Left (Interactions)
    const maxYLeft = d3.max(data, (d: ConversionReportPoint) => d.chatbotInteractions) || 600;
    const yScaleLeft = d3.scaleLinear()
      .domain([0, maxYLeft * 1.15])
      .range([innerHeight, 0]);

    // Y Scale Right (Sales count)
    const maxYRight = d3.max(data, (d: ConversionReportPoint) => d.completedSales) || 120;
    const yScaleRight = d3.scaleLinear()
      .domain([0, maxYRight * 1.25])
      .range([innerHeight, 0]);

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Gradients
    const defs = svg.append('defs');

    // Gradient for Chatbot Interactions
    const areaGradientInteractions = defs.append('linearGradient')
      .attr('id', 'grad-interactions')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    areaGradientInteractions.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#38bdf8')
      .attr('stop-opacity', 0.35);

    areaGradientInteractions.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#38bdf8')
      .attr('stop-opacity', 0.0);

    // Gradient for Sales
    const areaGradientSales = defs.append('linearGradient')
      .attr('id', 'grad-sales')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    areaGradientSales.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.45);

    areaGradientSales.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.0);

    // Grid lines
    const yGrid = d3.axisLeft(yScaleLeft)
      .ticks(5)
      .tickSize(-innerWidth)
      .tickFormat(() => '');

    g.append('g')
      .attr('class', 'grid')
      .call(yGrid)
      .selectAll('line')
      .attr('stroke', '#334155')
      .attr('stroke-dasharray', '3,3')
      .attr('stroke-opacity', 0.5);

    g.selectAll('.grid .domain').remove();

    // Area generators
    const areaInteractions = d3.area<typeof data[0]>()
      .x(d => xScale(d.date) || 0)
      .y0(innerHeight)
      .y1(d => yScaleLeft(d.chatbotInteractions))
      .curve(d3.curveMonotoneX);

    const areaSales = d3.area<typeof data[0]>()
      .x(d => xScale(d.date) || 0)
      .y0(innerHeight)
      .y1(d => yScaleRight(d.completedSales))
      .curve(d3.curveMonotoneX);

    // Render Areas
    g.append('path')
      .datum(data)
      .attr('fill', 'url(#grad-interactions)')
      .attr('d', areaInteractions);

    g.append('path')
      .datum(data)
      .attr('fill', 'url(#grad-sales)')
      .attr('d', areaSales);

    // Line generators
    const lineInteractions = d3.line<typeof data[0]>()
      .x(d => xScale(d.date) || 0)
      .y(d => yScaleLeft(d.chatbotInteractions))
      .curve(d3.curveMonotoneX);

    const lineSales = d3.line<typeof data[0]>()
      .x(d => xScale(d.date) || 0)
      .y(d => yScaleRight(d.completedSales))
      .curve(d3.curveMonotoneX);

    // Render Lines
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 2.5)
      .attr('d', lineInteractions);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2.5)
      .attr('d', lineSales);

    // Render Data Points for Interactions
    g.selectAll('.dot-interactions')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d: ConversionReportPoint) => xScale(d.date) || 0)
      .attr('cy', (d: ConversionReportPoint) => yScaleLeft(d.chatbotInteractions))
      .attr('r', 4)
      .attr('fill', '#0284c7')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 2);

    // Render Data Points for Sales
    g.selectAll('.dot-sales')
      .data(data)
      .enter()
      .append('circle')
      .attr('cx', (d: ConversionReportPoint) => xScale(d.date) || 0)
      .attr('cy', (d: ConversionReportPoint) => yScaleRight(d.completedSales))
      .attr('r', 4)
      .attr('fill', '#047857')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2);

    // Axes
    const xAxis = d3.axisBottom(xScale);
    const yAxisLeft = d3.axisLeft(yScaleLeft).ticks(5);
    const yAxisRight = d3.axisRight(yScaleRight).ticks(5);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .attr('color', '#94a3b8')
      .attr('font-size', '10px');

    g.append('g')
      .call(yAxisLeft)
      .attr('color', '#38bdf8')
      .attr('font-size', '10px');

    g.append('g')
      .attr('transform', `translate(${innerWidth},0)`)
      .call(yAxisRight)
      .attr('color', '#10b981')
      .attr('font-size', '10px');

    // Overlay for Hover Tooltips
    const overlay = g
      .append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair');

    overlay.on('mousemove', (event) => {
      const [mouseX] = d3.pointer(event);
      // Find closest point
      const domain = xScale.domain();
      let closestDate = domain[0];
      let minDistance = Infinity;

      domain.forEach((d) => {
        const xPos = xScale(d) || 0;
        const dist = Math.abs(xPos - mouseX);
        if (dist < minDistance) {
          minDistance = dist;
          closestDate = d;
        }
      });

      const pt = data.find((d) => d.date === closestDate);
      if (pt) {
        const rect = lineChartSvgRef.current?.getBoundingClientRect();
        if (rect) {
          setTooltip({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            content: (
              <div className="space-y-1">
                <div className="font-black text-white text-xs border-b border-slate-700 pb-1">
                  Data: {pt.date}
                </div>
                <div className="flex justify-between items-center text-[11px] space-x-3 text-sky-300">
                  <span>💬 Interações Chatbot:</span>
                  <strong className="font-mono text-white">{pt.chatbotInteractions}</strong>
                </div>
                <div className="flex justify-between items-center text-[11px] space-x-3 text-purple-300">
                  <span>🔗 Links Enviados:</span>
                  <strong className="font-mono text-white">{pt.checkoutLinksSent}</strong>
                </div>
                <div className="flex justify-between items-center text-[11px] space-x-3 text-emerald-300">
                  <span>🛒 Vendas Concluídas:</span>
                  <strong className="font-mono text-emerald-400">{pt.completedSales}</strong>
                </div>
                <div className="flex justify-between items-center text-[11px] space-x-3 text-amber-300">
                  <span>💰 Faturamento:</span>
                  <strong className="font-mono text-amber-300">R$ {pt.revenue.toLocaleString('pt-BR')}</strong>
                </div>
              </div>
            ),
          });
        }
      }
    });

    overlay.on('mouseleave', () => setTooltip(null));
  }, [reportData]);

  // Render D3 Donut Chart for Platforms
  useEffect(() => {
    if (!reportData || !donutChartSvgRef.current) return;

    const svg = d3.select(donutChartSvgRef.current);
    svg.selectAll('*').remove();

    const width = 240;
    const height = 240;
    const radius = Math.min(width, height) / 2 - 10;

    const data = reportData.platformBreakdown;
    const colorScale = d3.scaleOrdinal<string>()
      .domain(data.map(d => d.platform))
      .range(['#10b981', '#38bdf8', '#a855f7', '#f59e0b']);

    const pie = d3.pie<typeof data[0]>()
      .value(d => d.revenue)
      .sort(null);

    const arc = d3.arc<d3.PieArcDatum<typeof data[0]>>()
      .innerRadius(radius * 0.55)
      .outerRadius(radius);

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const arcs = g
      .selectAll('.arc')
      .data(pie(data))
      .enter()
      .append('g')
      .attr('class', 'arc');

    arcs
      .append('path')
      .attr('d', arc)
      .attr('fill', d => colorScale(d.data.platform))
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function (event, d) {
        d3.select(this).attr('opacity', 0.85);
      })
      .on('mouseout', function () {
        d3.select(this).attr('opacity', 1.0);
      });

    // Center text
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.2em')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .text('Receita Total');

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1em')
      .attr('fill', '#ffffff')
      .attr('font-size', '13px')
      .attr('font-weight', 'bold')
      .text(`R$ ${reportData.totals.totalRevenue.toLocaleString('pt-BR')}`);
  }, [reportData]);

  if (isLoading) {
    return (
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-8 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin mx-auto" />
        <span className="text-xs text-slate-400 font-medium">
          Gerando gráficos D3 de correlação entre Chatbot e Checkout...
        </span>
      </div>
    );
  }

  if (!reportData) return null;

  const filteredPlatforms = activePlatformFilter === 'all'
    ? reportData.platformBreakdown
    : reportData.platformBreakdown.filter(p => p.platform.toLowerCase() === activePlatformFilter.toLowerCase());

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-sky-500/20 border border-emerald-500/30 text-emerald-400">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-extrabold text-white">Relatórios de Conversão Funil & Checkout</h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase">
                D3 Interactive
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Correlação em tempo real entre interações no Chatbot (Tiledesk/WhatsApp) e vendas concluídas via Kiwify, Hotmart, Caktos e Eduzz.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-xs text-slate-400 flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Plataforma:</span>
          </span>
          <select
            value={activePlatformFilter}
            onChange={(e) => setActivePlatformFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-xs text-white rounded-lg px-3 py-1.5 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="all">Todas as Checkout Links</option>
            <option value="kiwify">Kiwify</option>
            <option value="hotmart">Hotmart</option>
            <option value="caktos">Caktos</option>
            <option value="eduzz">Eduzz</option>
          </select>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-400 font-medium flex items-center space-x-1">
            <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
            <span>Interações Chatbot</span>
          </span>
          <div className="text-lg font-black text-white font-mono">
            {reportData.totals.chatbotInteractions.toLocaleString('pt-BR')}
          </div>
          <span className="text-[10px] text-sky-400 font-semibold">Tiledesk + WhatsApp</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-400 font-medium flex items-center space-x-1">
            <Send className="w-3.5 h-3.5 text-purple-400" />
            <span>Links Enviados</span>
          </span>
          <div className="text-lg font-black text-white font-mono">
            {reportData.totals.checkoutLinksSent.toLocaleString('pt-BR')}
          </div>
          <span className="text-[10px] text-purple-300 font-semibold">70% de Retenção</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-400 font-medium flex items-center space-x-1">
            <MousePointerClick className="w-3.5 h-3.5 text-amber-400" />
            <span>Clicks no Checkout</span>
          </span>
          <div className="text-lg font-black text-white font-mono">
            {reportData.totals.checkoutClicks.toLocaleString('pt-BR')}
          </div>
          <span className="text-[10px] text-amber-400 font-semibold">CTR de 68.4%</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-400 font-medium flex items-center space-x-1">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            <span>Vendas Concluídas</span>
          </span>
          <div className="text-lg font-black text-emerald-400 font-mono">
            {reportData.totals.completedSales.toLocaleString('pt-BR')}
          </div>
          <span className="text-[10px] text-emerald-400 font-semibold">
            Conv. Global: {reportData.totals.globalConversionRate}%
          </span>
        </div>

        <div className="col-span-2 md:col-span-1 bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-emerald-300 font-medium flex items-center space-x-1">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>Receita Total</span>
          </span>
          <div className="text-lg font-black text-emerald-300 font-mono">
            R$ {reportData.totals.totalRevenue.toLocaleString('pt-BR')}
          </div>
          <span className="text-[10px] text-emerald-400 font-semibold">Via Checkouts Integrados</span>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* D3 Correlation Chart (Takes 2 Columns) */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3 relative">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-sky-400" />
                <span>Correlação: Interações do Chatbot (Azul) vs Vendas Finalizadas (Verde)</span>
              </h4>
              <p className="text-[11px] text-slate-400">
                Passe o mouse sobre os pontos do gráfico para inspecionar os detalhes diários.
              </p>
            </div>

            <div className="flex items-center space-x-3 text-[10px] font-semibold">
              <span className="flex items-center space-x-1 text-sky-400">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                <span>Interações</span>
              </span>
              <span className="flex items-center space-x-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                <span>Vendas</span>
              </span>
            </div>
          </div>

          <div className="relative">
            <svg ref={lineChartSvgRef} className="w-full h-auto" />
            
            {/* Tooltip Overlay */}
            {tooltip && (
              <div
                className="absolute z-20 pointer-events-none bg-slate-900/95 border border-slate-700 rounded-xl p-3 shadow-2xl backdrop-blur-md transition-all text-xs"
                style={{
                  left: `${Math.min(tooltip.x + 10, 480)}px`,
                  top: `${Math.max(tooltip.y - 120, 10)}px`,
                }}
              >
                {tooltip.content}
              </div>
            )}
          </div>
        </div>

        {/* D3 Donut & Platform Revenue Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-white flex items-center space-x-2 mb-2">
              <PieChartIcon className="w-4 h-4 text-purple-400" />
              <span>Distribuição por Plataforma de Checkout</span>
            </h4>
            <p className="text-[11px] text-slate-400 mb-3">
              Volume de vendas e receita capturada via links Kiwify, Hotmart, Caktos e Eduzz.
            </p>

            <div className="flex justify-center my-2">
              <svg ref={donutChartSvgRef} className="w-44 h-44" />
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-3">
            {filteredPlatforms.map((p) => {
              const platformColors: Record<string, string> = {
                Kiwify: 'bg-emerald-500 text-emerald-400 border-emerald-500/30',
                Hotmart: 'bg-sky-500 text-sky-400 border-sky-500/30',
                Caktos: 'bg-purple-500 text-purple-400 border-purple-500/30',
                Eduzz: 'bg-amber-500 text-amber-400 border-amber-500/30',
              };

              return (
                <div key={p.platform} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${platformColors[p.platform]?.split(' ')[0] || 'bg-slate-500'}`} />
                    <span className="font-bold text-white">{p.platform}</span>
                  </div>

                  <div className="flex items-center space-x-3 text-right">
                    <div>
                      <span className="block text-[10px] text-slate-400 font-mono">{p.salesCount} vendas</span>
                      <strong className="text-emerald-400 text-xs font-mono">R$ {p.revenue.toLocaleString('pt-BR')}</strong>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                      {p.conversionRate}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
