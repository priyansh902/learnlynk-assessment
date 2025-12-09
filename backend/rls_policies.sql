

WITH new_lead AS (
    INSERT INTO leads (tenant_id, owner_id, stage)
    VALUES (
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000002',
        'new'
    )
    RETURNING id AS lead_id, tenant_id
),
new_application AS (
    INSERT INTO applications (tenant_id, lead_id)
    SELECT tenant_id, lead_id FROM new_lead
    RETURNING id AS application_id, tenant_id
)
INSERT INTO tasks (tenant_id, application_id, type, due_at, status)
SELECT
    tenant_id,
    application_id,
    'call',                  -- task type: call, email, review
    NOW() + INTERVAL '1 DAY', -- due tomorrow
    'pending'                 -- initial status
FROM new_application
RETURNING id AS task_id;
