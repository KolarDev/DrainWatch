export interface HotspotIncident {
  latitude: unknown;
  longitude: unknown;
  category: string;
}

export function clusterHotspots(rows: HotspotIncident[]) {
  const clusters: Array<{ latitude: number; longitude: number; count: number; categories: string[] }> = [];
  for (const row of rows) {
    const latitude = Number(row.latitude);
    const longitude = Number(row.longitude);
    const cluster = clusters.find(
      (item) => Math.hypot((item.latitude - latitude) * 111000, (item.longitude - longitude) * 111000) <= 250,
    );
    if (cluster) {
      cluster.latitude = (cluster.latitude * cluster.count + latitude) / (cluster.count + 1);
      cluster.longitude = (cluster.longitude * cluster.count + longitude) / (cluster.count + 1);
      cluster.count += 1;
      cluster.categories.push(row.category);
    } else {
      clusters.push({ latitude, longitude, count: 1, categories: [row.category] });
    }
  }
  return clusters
    .filter((cluster) => cluster.count >= 3)
    .map((cluster, index) => ({
      id: index + 1,
      latitude: Math.round(cluster.latitude * 100) / 100,
      longitude: Math.round(cluster.longitude * 100) / 100,
      count: cluster.count,
      categories: [...new Set(cluster.categories)],
    }));
}
