CREATE TABLE IF NOT EXISTS backlog_item_assignees (
  backlog_item_id INTEGER NOT NULL REFERENCES backlog_items(id) ON DELETE CASCADE,
  team_member_id INTEGER NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  capacity_percent INTEGER,
  PRIMARY KEY (backlog_item_id, team_member_id)
);

CREATE INDEX IF NOT EXISTS idx_backlog_item_assignees_member ON backlog_item_assignees(team_member_id);

INSERT INTO backlog_item_assignees (backlog_item_id, team_member_id, capacity_percent)
SELECT id, assignee_id, NULL FROM backlog_items WHERE assignee_id IS NOT NULL;

DROP INDEX IF EXISTS idx_backlog_items_assignee;

ALTER TABLE backlog_items DROP COLUMN assignee_id;
