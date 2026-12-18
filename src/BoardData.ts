import { graphql } from "react-relay";
export const project = graphql`
  fragment BoardData_project on Project {
    id
    name
    rev
    graph {
      nodes {
        code
        layer
        ready
        frontier
        ghost
        reasons
      }
      edges {
        source
        target
        kind
      }
    }
    dashboard {
      at
      goal
      hour
      day
      waitMedian
      waitP90
      gateAttempts
      gateFailed
      mergeAttempts
      mergeFailed
      hours {
        at
        merged
        failures
        peak
        mergedCodes
        failedCodes
      }
      timeline {
        code
        attempts
        result
        reason
        gateStart
        gateEnd
        waitStart
        waitEnd
        mergeStart
        mergeEnd
      }
      queues {
        name
        day
        week
        median
        p90
        failed
        attempts
      }
      failures {
        kind
        name
        n
      }
      retries {
        code
        attempts
        failed
        merges
      }
      slow {
        code
        kind
        age
      }
    }
    timings {
      __typename
      ... on GateTiming {
        host
      }
      lastAt
      tool
      stage
      n
      last
      median
      p90
    }
    ledger {
      code
      day
      quote
      summary
      compressed
      scopes
      refs
      supersedes
    }
    importedAt
    spec
    menus {
      id
      name
      area
    }
    services {
      dispatchd {
        ...BoardData_service @relay(mask: false)
      }
      merged {
        ...BoardData_service @relay(mask: false)
      }
    }
    tickets {
      __typename
      id
      number
      code
      title
      area
      priority
      note
      dependencies {
        id
        number
      }
      ... on Decision {
        scopes
        quote
        compressed
        replaces {
          id
          number
        }
        resolution {
          __typename
          ... on ResolvedDecision {
            summary
            day
          }
          ... on WithdrawnDecision {
            reason
          }
          ... on PendingDecision {
            reason
          }
        }
      }
      ... on Task {
        paths
        fileDependencies {
          id
          number
        }
        references {
          id
          number
        }
        agent
        brief
        archNote
        mergeCondition
        dispatch
        events {
          time
          text
        }
        phase {
          __typename
          ... on Waiting {
            reason
          }
          ... on Ready {
            dispatchHold
          }
          ... on Reviewing {
            reason
          }
          ... on Running {
            worker {
              startedAt
              worktree
            }
          }
          ... on Blocked {
            reason
          }
          ... on Canceled {
            reason
          }
          ... on ManualMerge {
            message
          }
          ... on MergeQueued {
            candidate {
              ...BoardData_candidate @relay(mask: false)
            }
          }
          ... on Verifying {
            candidate {
              ...BoardData_candidate @relay(mask: false)
            }
            slot
            step
            startedAt
          }
          ... on Verified {
            candidate {
              ...BoardData_candidate @relay(mask: false)
            }
            tree
          }
          ... on Integrating {
            candidate {
              ...BoardData_candidate @relay(mask: false)
            }
            commit
          }
          ... on Completed {
            result
          }
          ... on Merged {
            commit
            mergedAt
            startedAt
            branch
            worktree
            result
          }
        }
      }
      ... on ImportedTicket {
        importedPhase {
          __typename
          ... on Blocked {
            reason
          }
          ... on Canceled {
            reason
          }
          ... on Completed {
            result
          }
          ... on ImportedActive {
            stage
          }
        }
        paths
        fileDependencies {
          id
          number
        }
        agent
        brief
        archNote
        mergeCondition
        decisionRef
        worktree
      }
    }
  }
`;
export const candidate = graphql`
  fragment BoardData_candidate on Candidate {
    branch
    head
    worktree
    queuedAt
    position
    message
  }
`;
export const service = graphql`
  fragment BoardData_service on Service {
    online
    paused
    max
    slots
    autoMerge
    lastRun
    error
    base
    unavailable
  }
`;
export const query = graphql`
  query BoardDataQuery($key: ID!) {
    projects {
      key
      name
    }
    project(key: $key) {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
export const changes = graphql`
  subscription BoardDataSubscription {
    projectChanged {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
export const saveTask = graphql`
  mutation BoardDataTaskMutation($rev: Int!, $input: TaskInput!) {
    saveTask(rev: $rev, input: $input) {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
export const saveDecision = graphql`
  mutation BoardDataDecisionMutation($rev: Int!, $input: DecisionInput!) {
    saveDecision(rev: $rev, input: $input) {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
export const addMenu = graphql`
  mutation BoardDataMenuMutation($rev: Int!, $input: MenuInput!) {
    addMenu(rev: $rev, input: $input) {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
export const pause = graphql`
  mutation BoardDataPauseMutation($service: ServiceName!, $paused: Boolean!) {
    setPaused(service: $service, paused: $paused) {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
export const limit = graphql`
  mutation BoardDataLimitMutation($max: Int!) {
    setWorkerLimit(max: $max) {
      ...BoardData_project @relay(mask: false)
    }
  }
`;
