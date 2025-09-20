declare global {
  interface Window {
    L: any;
    map: any;
    markers: any[];
    updateMapMarkers: (reports: any[]) => void;
    selectReport: (reportId: string) => void;
  }
}

export {};
