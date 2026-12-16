import { OrderCancelledEvent, Subjects, Listener, OrderStatus } from '@micromart/common';
import { Message } from 'node-nats-streaming';
import { queueGroupName } from './queue-group-name';
import { Order } from '../../models/order';

export class OrderCancelledListener extends Listener<OrderCancelledEvent> {
    subject: Subjects.OrderCancelled = Subjects.OrderCancelled;
    queueGroupName = queueGroupName;

    async onMessage(data: OrderCancelledEvent['data'], msg: Message) {
        const order = await Order.findOne({
            _id: data.id,
            version: data.version - 1
        });

        if (!order) {
            const existingOrder = await Order.findById(data.id);
            if (existingOrder) {
                try {
                    existingOrder.set({ status: OrderStatus.Cancelled });
                    await existingOrder.save();
                } catch (err) {}
            }
            return msg.ack();
        }

        try {
            order.set({ status: OrderStatus.Cancelled });
            await order.save();
        } catch (err) {}

        msg.ack();
    }
}
