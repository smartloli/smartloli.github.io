// 官网与控制台共用同一份模拟快照，按主题名称关联多个消费组。
const sample = {
  cluster: "生产集群",
  brokers: [
    { cpu: 26, memory: 51 },
    { cpu: 31, memory: 57 },
    { cpu: 26, memory: 50 },
  ],
  // 容量单位为 GB，读取和写入速率单位为 MB/s。
  topics: [
    { name: "orders.created", partitions: 12, days: 7, messages: 848000, size: 5.2, read: 2.1, write: 1.5 },
    { name: "orders.paid", partitions: 12, days: 7, messages: 882000, size: 4.3, read: 0.8, write: 0.7 },
    { name: "payments.settled", partitions: 6, days: 14, messages: 903000, size: 3.6, read: 0.4, write: 0.6 },
    { name: "warehouse.stock", partitions: 6, days: 7, messages: 962000, size: 3.2, read: 0.5, write: 0.8 },
    { name: "delivery.status", partitions: 9, days: 3, messages: 990000, size: 2.7, read: 1.2, write: 0.9 },
    { name: "audit.events", partitions: 3, days: 30, messages: 1020000, size: 4.8, read: 0.3, write: 0.2 },
  ],
  groups: [
    { name: "warehouse-sync", topic: "orders.created", lag: 2880 },
    { name: "order-indexer", topic: "orders.created", lag: 30 },
    { name: "billing-sync", topic: "orders.paid", lag: 1 },
    { name: "tracking-api", topic: "delivery.status", lag: 2 },
    { name: "audit-export", topic: "audit.events", lag: 0 },
  ],
};
