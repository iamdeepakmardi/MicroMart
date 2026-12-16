import { Listener, OrderCreatedEvent, Subjects } from '@micromart/common';
import { Message } from 'node-nats-streaming';
import { queueGroupName } from './queue-group-name';
import { Order } from '../../models/order';

export class OrderCreatedListener extends Listener<OrderCreatedEvent> {
    subject: Subjects.OrderCreated = Subjects.OrderCreated;
    queueGroupName = queueGroupName;

    async onMessage(data: OrderCreatedEvent['data'], msg: Message) {
        const existingOrder = await Order.findById(data.id);
        if (existingOrder) {
            return msg.ack();
        }

        try {
            const order = Order.build({
                id: data.id,
                price: data.ticket.price,
                status: data.status,
                userId: data.userId,
                version: data.version
            });
            await order.save();
        } catch (err) {}

        msg.ack();
    }
}
