import {
  createJump,
  type Command,
  type Jump,
  type JumpSetup,
  type Phase,
} from './jump.ts'

export type RecordedJump = Jump & { commands: Command[] }

export function createRecordedJump(setup: JumpSetup): RecordedJump {
  const jump = createJump(setup)
  const commands: Command[] = []

  function advance(command: Command) {
    const wasRiding = isRiding(jump.state.phase)
    jump.advance(command)
    if (wasRiding || isRiding(jump.state.phase)) {
      commands.push(command)
    }
  }

  return { ...jump, commands, advance }
}

function isRiding(phase: Phase): boolean {
  return phase === 'inrun' || phase === 'flight'
}
