"""Everyday questions for Jonny's search, and the tool whose documents should answer them (or "all": the shared standards).
LEARN was used to tune the search; CHECK was written before the change and never tuned on, so it is the honest score."""
LEARN = [("How do I get money back for shooting in Spain?", "incentives"), ("what tax rebate can I claim", "incentives"),
         ("Can the exec producer's salary count toward the rebate?", "incentives"), ("how much can I borrow against presales", "finance"),
         ("who gets paid back first", "finance"), ("is my movie British enough", "bfi"), ("points needed to pass the cultural test", "bfi"),
         ("why did my script get a Pass", "coverage"), ("what does Consider mean", "coverage"), ("how is the script marked", "coverage"),
         ("how many days should we shoot", "schedule"), ("what's a stripboard", "schedule"), ("how do you work out crew wages", "schedule"),
         ("what is my lead actor worth abroad", "sales"), ("what's a take price", "sales"), ("what would Germany pay for this film", "sales"),
         ("which car company could sponsor us", "brand"), ("are we ready to close", "greenlight"),
         ("what paperwork do lenders want to see", "greenlight"), ("does my pitch deck sell the film", "lookbook"),
         ("how do I fill in the contract", "agreement")]
CHECK = [("where is the cheapest country to film", "incentives"), ("do we qualify for the UK credit if half the shoot is in Ireland", "incentives"),
         ("when does the government pay us the money", "incentives"), ("we have a hole in the money, how do we fill it", "finance"),
         ("how much of the budget can be a loan", "finance"), ("what do investors get out of it", "finance"),
         ("does a British writer give us points", "bfi"), ("how do we become an official British film", "bfi"),
         ("is the dialogue in my screenplay any good", "coverage"), ("what score does a script need to be recommended", "coverage"),
         ("how long will filming take", "schedule"), ("what does a gaffer cost per week", "schedule"), ("can we do fewer night shoots", "schedule"),
         ("how much would distributors pay in France", "sales"), ("is this director bankable", "sales"),
         ("could a drinks company pay to be in a scene", "brand"), ("what is stopping us getting the green light", "greenlight"),
         ("what goes in the data room", "greenlight"), ("are my mood board images strong enough", "lookbook"), ("which bits of the term sheet can I change", "agreement")]


def score(search, questions):
    first = top = 0
    for q, tool in questions:
        got = [r["tool"] for r in search(q, None, k=5, question=q)]
        first += bool(got) and got[0] == tool
        top += tool in got
    return first, top
