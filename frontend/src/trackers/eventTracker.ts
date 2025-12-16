/**
 * Event Tracker - Client-side telemetry collection
 */

const API_BASE = '/api';

interface TrackingEvent {
    userToken: string;
    eventType: string;
    pageUrl?: string;
    elementId?: string;
    elementClass?: string;
    xCoordinate?: number;
    yCoordinate?: number;
    hoverDurationMs?: number;
    timeToClickMs?: number;
    scenarioId?: string;
    metadata?: Record<string, unknown>;
}

// Get user token from localStorage
export function getUserToken(): string | null {
    return localStorage.getItem('phishaware_token');
}

// Set user token
export function setUserToken(token: string): void {
    localStorage.setItem('phishaware_token', token);
}

// Track an event
export async function trackEvent(event: Omit<TrackingEvent, 'userToken'>): Promise<void> {
    const userToken = getUserToken();
    if (!userToken) return;

    try {
        await fetch(`${API_BASE}/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...event, userToken })
        });
    } catch (error) {
        console.error('Failed to track event:', error);
    }
}

// Track click events
export function trackClick(
    elementId: string,
    x: number,
    y: number,
    scenarioId?: string
): void {
    trackEvent({
        eventType: 'click',
        pageUrl: window.location.pathname,
        elementId,
        xCoordinate: x,
        yCoordinate: y,
        scenarioId
    });
}

// Track hover events
export function trackHover(
    elementId: string,
    durationMs: number,
    scenarioId?: string
): void {
    trackEvent({
        eventType: 'hover',
        pageUrl: window.location.pathname,
        elementId,
        hoverDurationMs: durationMs,
        scenarioId
    });
}

// Track form submissions
export async function trackSubmit(
    scenarioId: string,
    formData: Record<string, unknown>,
    fellForPhish: boolean
): Promise<void> {
    const userToken = getUserToken();
    if (!userToken) return;

    try {
        await fetch(`${API_BASE}/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userToken, scenarioId, formData, fellForPhish })
        });
    } catch (error) {
        console.error('Failed to track submit:', error);
    }
}

// Track page view
export function trackPageView(pageUrl: string): void {
    trackEvent({
        eventType: 'page_view',
        pageUrl
    });
}

// Track scenario start
export function trackScenarioStart(scenarioId: string): void {
    trackEvent({
        eventType: 'scenario_start',
        scenarioId,
        pageUrl: window.location.pathname
    });
}

// Track scenario completion
export async function trackScenarioComplete(
    scenarioId: string,
    fellForPhish: boolean,
    timeSpentMs: number,
    actionsTaken: string[]
): Promise<void> {
    const userToken = getUserToken();
    if (!userToken) return;

    try {
        await fetch(`${API_BASE}/scenarios/${scenarioId}/complete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userToken, fellForPhish, timeSpentMs, actionsTaken })
        });
    } catch (error) {
        console.error('Failed to complete scenario:', error);
    }
}

// Time-to-click tracker
let pageLoadTime: number = Date.now();

export function resetPageLoadTime(): void {
    pageLoadTime = Date.now();
}

export function getTimeToClick(): number {
    return Date.now() - pageLoadTime;
}

// Hover duration tracker
const hoverStartTimes: Map<string, number> = new Map();

export function startHoverTracking(elementId: string): void {
    hoverStartTimes.set(elementId, Date.now());
}

export function endHoverTracking(elementId: string, scenarioId?: string): void {
    const startTime = hoverStartTimes.get(elementId);
    if (startTime) {
        const duration = Date.now() - startTime;
        if (duration > 500) { // Only track if hovered for more than 500ms
            trackHover(elementId, duration, scenarioId);
        }
        hoverStartTimes.delete(elementId);
    }
}

// Auto-track clicks on elements with data-track attribute
export function initAutoTracking(): void {
    document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const trackId = target.getAttribute('data-track');

        if (trackId) {
            trackClick(trackId, e.clientX, e.clientY);
        }
    });
}
