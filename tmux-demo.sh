#!/usr/bin/env bash

SESSION="micromart"

# Start new tmux session detached
tmux new-session -d -s $SESSION

# Split horizontally (Left & Right)
tmux split-window -h -t $SESSION:0.0

# Split Left pane vertically (Top-Left & Bottom-Left)
tmux split-window -v -t $SESSION:0.0

# Pane 0 (Top-Left): Container health
tmux send-keys -t $SESSION:0.0 "docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'" C-m

# Pane 1 (Bottom-Left): Ready interactive terminal
tmux send-keys -t $SESSION:0.1 "clear && echo 'Ready for CLI / Seeding...'" C-m

# Pane 2 (Right): Live high-signal event logs
tmux send-keys -t $SESSION:0.2 "docker compose logs -f --tail=10 catalog orders expiration payments" C-m

# Select the interactive pane and attach
tmux select-pane -t $SESSION:0.1
tmux attach -t $SESSION

