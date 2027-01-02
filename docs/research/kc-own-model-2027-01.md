# KC's own model: plan and price

2 January 2027. Nothing is trained, bought or connected yet.

## Result

An open model can be trained further into a KC version for 0 dollars. The tool was in the owner's own list: Unsloth. One step is unproven: whether Cloudflare runs the trained version of gpt-oss-20b.

## What the links in the list give

| Link | What it does for KC | Licence | Verdict |
|---|---|---|---|
| [Unsloth](https://github.com/unslothai/unsloth) | Trains open models further. Has a [free notebook](https://github.com/unslothai/notebooks/blob/main/nb/gpt-oss-(20B)-Fine-tuning.ipynb) for gpt-oss-20b, the model KC Code uses, on Google's free T4 computer | Apache 2.0, notebooks LGPL 3.0 | Use it |
| [LlamaFactory](https://github.com/hiyouga/LlamaFactory) | The same job | Apache 2.0 | Second choice |
| [gpt-oss](https://github.com/openai/gpt-oss) | The open model itself | Apache 2.0 | The base |
| [nanoGPT](https://github.com/karpathy/nanoGPT) | Trains from zero. Its author calls it old and points to [nanochat](https://github.com/karpathy/nanochat): about 48 dollars for a model as able as GPT-2 from 2019 | MIT | To learn from. Far weaker than KC's model today |
| [LLMs-from-scratch](https://github.com/rasbt/LLMs-from-scratch) | A course | Not checked | To learn from |
| [REA](https://github.com/morluto/rea) | Looks inside a program that is on your computer | MIT | Cannot help here: ChatGPT's model runs on OpenAI's servers, so there is no file to look into |

## The plan

| Step | What happens | Price |
|---|---|---|
| 1. Prove the road | Train a tiny test version (30 steps, as in the notebook), load it into Cloudflare, ask it one question | 0 |
| 2. Collect examples | Questions and good answers written by people: [Aya](https://huggingface.co/datasets/CohereLabs/aya_dataset) (65 languages) and [OpenAssistant 2](https://huggingface.co/datasets/OpenAssistant/oasst2), both reported as Apache 2.0, plus examples from the owner. No customer chats | 0 |
| 3. Train | Unsloth on the free computer. If its time is not enough: an H100 computer for about 2 to 5 dollars an hour | 0, or about 60 dollars for 20 hours |
| 4. Compare | KC's existing questions, old model against new, every answer read. The new one goes in only if it is better | 0 |
| 5. Run it | On the owner's Cloudflare account, no other key. Cloudflare's trial of trained versions is free for now; each answer uses the normal units | 0 inside the free 10,000 units a day |

If step 1 fails, two roads are left:

- **Fireworks**: trains GLM-5.3 Flash for 8.89 dollars per million tokens (free until 7 January 2027) and runs it for 0.15 dollars in and 0.50 dollars out per million. At 3,000 tokens in and 900 out, 1,000 answers a day cost about 27 dollars a month. It needs one secret key on KC's server.
- **An own computer with an H100, all day**: about 2,110 dollars a month at 2.89 dollars an hour.

## What is not known

- Cloudflare's page for gpt-oss-20b lists a `lora` setting, but not the label "LoRA: Yes" that Mistral 7B has. Its guide names only `mistral`, `gemma` and `llama` as types. Only step 1 can show it.
- Cloudflare takes files under 300 MB and rank up to 32. The notebook uses rank 8.
- Gemma 4, which answers in KC's chat, has no such setting at Cloudflare. So this starts with Code.
- How many examples are enough, and how much better the answers get.

## What training can and cannot do

It teaches manner: form, tone, honesty, KC's way of answering. [One study](https://arxiv.org/abs/2402.05119) found that this kind of training mostly learns how to begin and the style, and [another](https://arxiv.org/abs/2405.05904) that teaching new facts makes a model invent more. So the KC version will not beat ChatGPT's best models. More intelligence comes from a bigger base model.

## A rule about the examples

[Anthropic's rules](https://support.claude.com/en/articles/12326764-can-i-use-my-outputs-to-train-an-ai-model) do not allow Claude's answers as training material for a general chat model, nor helping somebody else do that. OpenAI has a similar rule for ChatGPT's answers. KC is a general chat app. So no example may be written by Claude or ChatGPT, and the owner should have Anthropic's written answer before Claude does any of the training work. This is not legal advice.

## Sources read on 2 January 2027

Cloudflare: [trained versions](https://developers.cloudflare.com/workers-ai/features/fine-tunes/loras/), [gpt-oss-20b](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/), [prices](https://developers.cloudflare.com/workers-ai/platform/pricing/). Found by search, pages not opened: [Fireworks prices](https://fireworks.ai/pricing), [computer prices](https://aliteq.com/h100-price), the data licences, the two studies and the two companies' rules. Check these again before money is spent.
