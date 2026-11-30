import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface StreamingService {
    id: string;
    label: string;
    emoji: string;
    url: string | null; // null = built-in IPTV/Xtream workspace
}

export const STREAMING_SERVICES: StreamingService[] = [
    {
        id: 'sports',
        label: 'رياضة & IPTV',
        emoji: '⚽',
        url: null,
    },
    {
        id: 'prime',
        label: 'Prime Video',
        emoji: '🎬',
        url: 'https://www.primevideo.com',
    },
    {
        id: 'watchit',
        label: 'WATCH IT',
        emoji: '📺',
        url: 'https://www.watchit.com',
    },
    {
        id: 'osn',
        label: 'OSN+',
        emoji: '🎥',
        url: 'https://osnplus.com',
    },
    {
        id: 'yango',
        label: 'Yango Play',
        emoji: '🎭',
        url: 'https://play.yango.com',
    },
];

@Component({
    selector: 'app-services-sidebar',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <nav class="services-sidebar" aria-label="StreamBox services">
            <div class="sidebar-logo" title="StreamBox">📡</div>
            @for (svc of services(); track svc.id) {
                <button
                    type="button"
                    class="sidebar-tab"
                    [class.active]="activeId() === svc.id"
                    [title]="svc.label"
                    (click)="serviceSelected.emit(svc.id)"
                >
                    <span class="tab-emoji">{{ svc.emoji }}</span>
                    <span class="tab-label">{{ svc.label }}</span>
                </button>
            }
        </nav>
    `,
    styles: [
        `
            .services-sidebar {
                display: flex;
                flex-direction: column;
                align-items: stretch;
                width: 64px;
                min-width: 64px;
                background: #0d0f13;
                border-right: 1px solid rgba(255, 255, 255, 0.08);
                padding: 10px 0;
                gap: 6px;
                overflow: hidden;
                transition: width 0.18s ease;
                z-index: 100;
            }

            .services-sidebar:hover {
                width: 176px;
            }

            .sidebar-logo {
                font-size: 22px;
                text-align: center;
                padding: 10px 0 14px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                margin-bottom: 4px;
                user-select: none;
            }

            .sidebar-tab {
                position: relative;
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 10px 14px;
                background: transparent;
                border: none;
                border-radius: 10px;
                margin: 0 8px;
                cursor: pointer;
                color: #a0a8b8;
                font-size: 13px;
                font-weight: 500;
                white-space: nowrap;
                overflow: hidden;
                transition:
                    background 0.15s,
                    color 0.15s;
            }

            .sidebar-tab:hover {
                background: rgba(255, 255, 255, 0.08);
                color: #ffffff;
            }

            .sidebar-tab.active {
                background: rgba(56, 189, 248, 0.16);
                color: #38bdf8;
            }

            .tab-emoji {
                font-size: 19px;
                min-width: 24px;
                text-align: center;
            }

            .tab-label {
                font-size: 13px;
                overflow: hidden;
                text-overflow: ellipsis;
            }
        `,
    ],
})
export class ServicesSidebarComponent {
    services = input<StreamingService[]>([]);
    activeId = input<string>('sports');
    serviceSelected = output<string>();
}
