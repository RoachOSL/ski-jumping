import {
  createJump,
  isRiding,
  NO_COMMAND,
  type Command,
  type Jump,
  type JumpSetup,
} from './jump.ts'

export type RecordedJump = Jump & { commands: Command[] }

export function createRecordedJump(setup: JumpSetup): RecordedJump {
  const jump = createJump(setup)
  const commands: Command[] = []
  const recorded: RecordedJump = { ...jump, commands, advance }

  function advance(command: Command) {
    const { state } = jump
    const wasRiding = isRiding(state.phase)
    const windStart = state.windTime
    jump.advance(command)
    if (!wasRiding && state.phase === 'inrun') {
      recorded.setup = { ...setup, windStart }
    }
    if (wasRiding || isRiding(state.phase)) {
      commands.push(command)
    }
  }

  return recorded
}

export function createCommandReader(commands: Command[]): () => Command {
  let step = 0
  return () => commands[step++] ?? NO_COMMAND
}
