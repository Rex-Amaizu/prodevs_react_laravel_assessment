<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QueueTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_decisions_survive_a_fresh_queue_request(): void
    {
        foreach ([1 => 'Shortlisted', 2 => 'Declined'] as $id => $status) {
            $this->patchJson("/api/applications/$id/status", compact('status'))->assertOk();
            $this->assertDatabaseHas('applications', compact('id', 'status'));
            $this->getJson('/api/roles/1/applications')->assertJsonFragment(compact('id', 'status'));
        }
    }

    public function test_invalid_decision_keeps_existing_status(): void
    {
        $this->patchJson('/api/applications/1/status', ['status' => 'Hired'])
            ->assertUnprocessable()->assertJsonValidationErrors('status');
        $this->assertDatabaseHas('applications', ['id' => 1, 'status' => 'New']);
    }

    public function test_final_decision_cannot_be_overwritten(): void
    {
        $this->patchJson('/api/applications/3/status', ['status' => 'Declined'])->assertConflict();
        $this->assertDatabaseHas('applications', ['id' => 3, 'status' => 'Shortlisted']);
    }

    public function test_roles_have_separate_queues(): void
    {
        $this->getJson('/api/roles')->assertOk()->assertJsonCount(2);
        $this->getJson('/api/roles/2/applications')->assertOk()->assertJsonCount(8)
            ->assertJsonMissing(['role_id' => 1])->assertJsonFragment(['name' => 'Chidi Obi']);
    }

    public function test_status_filter_preserves_role_scope(): void
    {
        $this->getJson('/api/roles/1/applications?status=Declined')->assertExactJson([
            ['id' => 5, 'role_id' => 1, 'name' => 'Sofia Reyes', 'status' => 'Declined'],
        ]);
    }
}
