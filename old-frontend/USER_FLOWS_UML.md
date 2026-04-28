# User Flows UML (Mermaid)

## Student flow: create startup and build team

```mermaid
sequenceDiagram
  participant Student
  participant Platform
  participant TeamMember
  participant Mentor

  Student->>Platform: Sign up (student)
  Student->>Platform: Create startup project (startup only)
  Platform-->>TeamMember: Publish open roles
  TeamMember->>Platform: Apply to project
  Platform-->>Student: Candidates + match score
  Student->>Platform: Accept team members
  Platform-->>Mentor: Assign mentor
  Mentor->>Platform: Review milestones
  Platform-->>Student: Demo day invite
```

## Company flow: outsource project to students

```mermaid
sequenceDiagram
  participant Company
  participant Platform
  participant Student
  participant Team

  Company->>Platform: Sign up (company)
  Company->>Platform: Post outsource project (outsourcing only)
  Platform-->>Student: Project appears in feed
  Student->>Platform: Apply / propose team
  Platform-->>Company: Shortlist candidates
  Company->>Platform: Select team
  Platform-->>Team: Create workspace
  Team->>Platform: Deliver milestones
  Company->>Platform: Approve results
```

## Admin flow: verification and moderation

```mermaid
stateDiagram-v2
  [*] --> NewProject
  NewProject --> AutoChecks: Submit
  AutoChecks --> NeedsReview: Risk flagged
  AutoChecks --> Approved: Pass
  NeedsReview --> Approved: Moderator approves
  NeedsReview --> Rejected: Moderator rejects
  Approved --> Published
  Rejected --> [*]
```
