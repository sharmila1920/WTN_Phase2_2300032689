# Day 12 — Event-Driven Microservices using Apache Kafka

## Workflow
`Student Registration (student-service:8081)` → `StudentEventProducer` → Kafka topic **`student-events`** → `StudentEventConsumer` → `Marks Service (8083)` → persists notification in `marks_db.event_notifications`.

## Start Kafka & Create Topic
```bash
cd ../../Capstone_Project/Backend
docker compose up -d zookeeper kafka

# Optional explicit topic creation
docker exec -it wtn-kafka kafka-topics --create \
  --topic student-events \
  --bootstrap-server localhost:9092 \
  --partitions 1 --replication-factor 1
```

## Source Files
- Producer: `Capstone_Project/Backend/student-service/src/main/java/com/wtn/student/kafka/StudentEventProducer.java`
- Consumer: `Capstone_Project/Backend/marks-service/src/main/java/com/wtn/marks/kafka/StudentEventConsumer.java`

## Exercise 12. Event-Driven Microservices using Apache Kafka

In simple words: I use Kafka to send messages between services without making them depend on a direct request at every step. For example, when a student is registered, the Student Service publishes an event and another service can receive it and take the required action.

Start a Kafka broker using the lab's approved local installation or Docker setup. Create a topic named student-events. Add Spring for Apache Kafka to the relevant services.
```bash
# Create topic (Kafka CLI; command options may vary by Kafka version)
kafka-topics.sh --create --topic student-events --bootstrap-server localhost:9092
```
```java
@Service
public class StudentEventProducer {
    private final KafkaTemplate<String, String> kafka;
    public StudentEventProducer(KafkaTemplate<String, String> kafka) { this.kafka = kafka; }

    public void publish(String jsonEvent) {
        kafka.send("student-events", jsonEvent);
    }
}

@Component
public class MarksEventConsumer {
    @KafkaListener(topics = "student-events", groupId = "marks-group")
    public void receive(String event) {
        System.out.println("Student registration event: " + event);
    }
}
```
Example event: {"eventType":"STUDENT_REGISTERED","studentId":101,"studentName":"Anu"}. After a student is registered, the Student Service publishes the event. The Marks Service consumes it and can initialize a marks profile. In a real system, use a versioned event DTO, JSON serialization, error handling, retries and idempotent consumers.
