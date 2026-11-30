import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    NO_ERRORS_SCHEMA,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { StreamingService } from '../services-sidebar/services-sidebar.component';

interface ElectronWebviewElement extends HTMLElement {
    goBack?: () => void;
    goForward?: () => void;
    reload?: () => void;
    getURL?: () => string;
    loadURL?: (url: string) => Promise<void>;
}

@Component({
    selector: 'app-service-webview',
    standalone: true,
    schemas: [NO_ERRORS_SCHEMA],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="webview-wrap" [class.visible]="isActive()">
            <div class="webview-toolbar">
                <div class="toolbar-actions">
                    <button
                        type="button"
                        class="tb-btn"
                        title="رجوع"
                        (click)="goBack()"
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        class="tb-btn"
                        title="تقدم"
                        (click)="goForward()"
                    >
                        →
                    </button>
                    <button
                        type="button"
                        class="tb-btn"
                        title="تحديث الصفحة"
                        (click)="reload()"
                    >
                        ↻
                    </button>
                    <button
                        type="button"
                        class="tb-btn"
                        title="الصفحة الرئيسية"
                        (click)="goHome()"
                    >
                        ⌂
                    </button>
                </div>

                <div class="toolbar-title">
                    <span class="svc-badge">{{ service().emoji }} {{ service().label }}</span>
                    <span class="svc-url">{{ currentUrl() || service().url }}</span>
                </div>

                <div class="toolbar-actions">
                    <button
                        type="button"
                        class="tb-btn external"
                        title="لو ظهر خطأ حماية DRM، افتح الصفحة الحالية في متصفح النظام (Edge/Chrome) بجودة 4K"
                        (click)="openInExternalBrowser()"
                    >
                        ↗ فتح في المتصفح
                    </button>
                    <button
                        type="button"
                        class="tb-btn close"
                        title="إغلاق التبويب لتفريغ الرام"
                        (click)="unloadRequested.emit(service().id)"
                    >
                        ✕
                    </button>
                </div>
            </div>

            @if (service().url) {
                <webview
                    #wv
                    [attr.src]="service().url"
                    [attr.partition]="'persist:streambox-' + service().id"
                    allowpopups
                    useragent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"
                    (did-navigate)="onDidNavigate($event)"
                    (did-navigate-in-page)="onDidNavigate($event)"
                ></webview>
            }
        </div>
    `,
    styles: [
        `
            :host {
                display: contents;
            }
            .webview-wrap {
                position: absolute;
                inset: 0;
                display: none;
                flex-direction: column;
                background: #0b0d10;
            }
            .webview-wrap.visible {
                display: flex;
            }
            .webview-toolbar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                height: 38px;
                min-height: 38px;
                padding: 0 12px;
                background: #14171f;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                color: #e2e8f0;
                font-size: 12px;
            }
            .toolbar-actions {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            .toolbar-title {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
                flex: 1;
            }
            .svc-badge {
                font-weight: 600;
                color: #f8fafc;
                white-space: nowrap;
            }
            .svc-url {
                color: #64748b;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                font-size: 11px;
            }
            .tb-btn {
                background: rgba(255, 255, 255, 0.06);
                color: #cbd5e1;
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 6px;
                padding: 4px 8px;
                cursor: pointer;
                font-size: 12px;
                line-height: 1.2;
                white-space: nowrap;
            }
            .tb-btn:hover {
                background: rgba(255, 255, 255, 0.14);
                color: #ffffff;
            }
            .tb-btn.external {
                background: rgba(56, 189, 248, 0.14);
                border-color: rgba(56, 189, 248, 0.3);
                color: #7dd3fc;
            }
            .tb-btn.close:hover {
                background: rgba(239, 68, 68, 0.25);
                color: #fca5a5;
            }
            webview {
                flex: 1;
                width: 100%;
                border: none;
            }
        `,
    ],
})
export class ServiceWebviewComponent {
    service = input.required<StreamingService>();
    isActive = input<boolean>(false);
    unloadRequested = output<string>();

    readonly currentUrl = signal<string>('');
    private readonly wv = viewChild<ElementRef<ElectronWebviewElement>>('wv');

    onDidNavigate(event: Event): void {
        const navEvent = event as Event & { url?: string };
        if (navEvent.url) {
            this.currentUrl.set(navEvent.url);
        }
    }

    goBack(): void {
        this.wv()?.nativeElement?.goBack?.();
    }

    goForward(): void {
        this.wv()?.nativeElement?.goForward?.();
    }

    reload(): void {
        this.wv()?.nativeElement?.reload?.();
    }

    goHome(): void {
        const home = this.service().url;
        if (home) {
            void this.wv()?.nativeElement?.loadURL?.(home);
        }
    }

    openInExternalBrowser(): void {
        const liveUrl =
            this.wv()?.nativeElement?.getURL?.() ||
            this.currentUrl() ||
            this.service().url;
        if (liveUrl) {
            window.open(liveUrl, '_blank', 'noopener');
        }
    }
}
