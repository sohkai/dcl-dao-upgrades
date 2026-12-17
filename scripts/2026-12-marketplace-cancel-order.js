const abi = require('web3-eth-abi')

const { abis, utils } = require('../src')

const {
  chainEnv,
  debug,
  encoding: { encodeCallsScript, encodeForward },
} = utils

const additionalChainConfig = {}

const VOTE_TITLE =
  'Cancel order 0x45be7e91697e3b1d8c37203bfafdb830cb21d36c5bd83761f6db19d65f7357d1 on the original Marketplace (0x8e5660b4ab70168b5a6feea0e0315cb49c8cd539)'

const { orgUrl, kernel, acl, agent, sabVoting, sabTokenManager } = chainEnv.buildConfig(additionalChainConfig)

/*******************
 * BUILD EVMSCRIPT *
 *******************/

async function main() {
  console.log()
  console.log('============================================================')
  console.log()
  console.log(`Planning modifications to the Decentraland DAO on network ${chainEnv.getName()}:`)
  console.log('  Cancel Marketplace order')
  console.log()
  console.log('This organization will be targetted:')
  console.log(`  - Url:                     ${orgUrl}`)
  console.log(`  - Kernel:                  ${kernel}`)
  console.log(`  - ACL:                     ${acl}`)
  console.log(`  - Agent:                   ${agent}`)
  console.log(`  - SAB Voting:              ${sabVoting}`)
  console.log(`  - SAB Token Manager:       ${sabTokenManager}`)
  console.log()
  console.log('============================================================')
  console.log()

  const agentExecuteExternalAction = [
    {
      to: agent,
      data: abi.encodeFunctionCall(abis.AGENT_EXECUTE, [
        '0x8e5660b4ab70168b5a6feea0e0315cb49c8cd539', // Marketplace proxy (MANA orders)
        0,
        abi.encodeFunctionCall(abis.MARKETPLACE_CANCEL_ORDER, [
          '0xf87e31492faf9a91b02ee0deaad50d51d56d5d4d', // LAND registry
          '115792089237316195423570985008687907803929041462104486837268265930306738978820', // LAND -145,4
        ]),
      ]),
    },
  ]
  const agentExecuteCallsScript = encodeCallsScript(agentExecuteExternalAction)
  const sabNewVoteData = abi.encodeFunctionCall(abis.VOTING_NEW_VOTE, [agentExecuteCallsScript, VOTE_TITLE])
  const sabVoteForwardCallScriptForTokenManager = encodeCallsScript([{ to: sabVoting, data: sabNewVoteData }])
  const sabForwardDataForTokenManager = encodeForward(sabVoteForwardCallScriptForTokenManager)

  console.log('Cancel Marketplace order')
  console.log('  Raw data to create a vote through SAB Token Manager:')
  console.log(`    ${sabForwardDataForTokenManager}`)
  console.log()
  console.log('  Send as raw transaction with:')
  console.log(`    { "to": "${sabTokenManager}", "data": "${sabForwardDataForTokenManager}" }`)
  console.log()

  debug(`Calls script steps (length: ${agentExecuteCallsScript.length}):`)
  debug(agentExecuteCallsScript)
  debug()
}

/*******
 * RUN *
 *******/

main()
